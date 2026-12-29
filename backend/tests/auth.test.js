import assert from "node:assert/strict";
import { test } from "node:test";
import bcrypt from "bcrypt";
import { decodeJwt, SignJWT } from "jose";
import mongoose from "mongoose";
import { migrate } from "../scripts/migrate.js";
import { app, files, PASSWORD, request, signUp } from "./helpers/app.js";

const users = () => mongoose.connection.collection("users");
const signIn = (email, password = PASSWORD) => request(app).post("/api/user/login").send({ email, password });
const account = { fullname: "Asha Rao", email: "asha@example.com", contact: "0987654321", password: PASSWORD, role: "student" };

test("signing up saves the account before answering, and signs in", async () => {
    const agent = request.agent(app);
    const response = await agent.post("/api/user/register").send({ ...account, email: "  Asha@Example.com " });

    assert.equal(response.status, 201);
    assert.equal(response.body.user.email, "asha@example.com");
    assert.equal(response.body.user.contact, "0987654321", "leading zeros are kept");
    assert.doesNotMatch(response.text, /password/i);
    assert.equal(await users().countDocuments(), 1);
    assert.equal((await agent.get("/api/user/me")).body.user.email, "asha@example.com");
});

test("the session cookie can't be read by scripts or sent from other sites", async () => {
    const response = await request(app).post("/api/user/register").send(account);
    assert.match(response.headers["set-cookie"][0], /HttpOnly/);
    assert.match(response.headers["set-cookie"][0], /SameSite=Strict/);
    assert.doesNotMatch(response.headers["set-cookie"][0], /Secure/);
});

test("the session cookie is secure behind an https proxy", async (t) => {
    app.set("trust proxy", 1);
    t.after(() => app.set("trust proxy", 0));
    const response = await request(app).post("/api/user/register").set("X-Forwarded-Proto", "https").send(account);
    assert.match(response.headers["set-cookie"][0], /Secure/);
});

test("signing up reports each invalid field", async () => {
    const response = await request(app).post("/api/user/register").send({ email: "nope", password: "short", contact: "abc", role: "admin" });
    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
    assert.deepEqual(Object.keys(response.body.errors).sort(), ["contact", "email", "fullname", "password", "role"]);
});

test("an email can be used once, whatever its capitals, even in parallel", async () => {
    const attempts = await Promise.all(["asha@example.com", "ASHA@example.com", "Asha@Example.com"]
        .map((email) => request(app).post("/api/user/register").send({ ...account, email })));
    assert.deepEqual(attempts.map((response) => response.status).sort(), [201, 409, 409]);
    assert.equal(await users().countDocuments(), 1);
});

test("sign in rejects query operators and wrong passwords with the same shape", async () => {
    await signUp("student", { email: "asha@example.com" });
    assert.equal((await signIn({ $gt: "" })).status, 400);
    assert.equal((await signIn("asha@example.com", { $ne: "" })).status, 400);

    const wrong = await signIn("asha@example.com", "wrong password");
    const unknown = await signIn("nobody@example.com");
    assert.equal(wrong.status, 401);
    assert.deepEqual(wrong.body, unknown.body);
});

test("accounts from the old version still sign in", async () => {
    const old = { fullname: "Old", contact: 9876543210, role: "student", profile: { skills: [] } };
    const [first, second] = await Promise.all([bcrypt.hash("abc", 4), bcrypt.hash("xyz", 4)]);
    // Mixed case, a short password, a numeric phone number, and the same email twice.
    await users().insertMany([
        { ...old, email: "Mixed.Case@Example.com", password: first },
        { ...old, email: "mixed.case@example.com", password: second, fullname: "Duplicate" }
    ]);

    const response = await signIn("mixed.case@example.com", "abc");
    assert.equal(response.status, 200);
    assert.equal(response.body.user.fullname, "Old");
    assert.equal(response.body.user.contact, "9876543210");
    assert.equal((await signIn("MIXED.case@example.com", "xyz")).body.user.fullname, "Duplicate");
});

test("an old account can edit its profile without its email changing", async () => {
    await users().insertOne({ fullname: "Old", email: "Old@Example.com", contact: 9876543210, role: "student", password: await bcrypt.hash("abc", 4) });
    const agent = request.agent(app);
    await agent.post("/api/user/login").send({ email: "old@example.com", password: "abc" });

    const response = await agent.put("/api/user/profile/update").send({ email: "old@example.com", bio: "Hello" });
    assert.equal(response.status, 200);
    assert.equal(response.body.user.email, "Old@Example.com");
    assert.equal(response.body.user.profile.bio, "Hello");
});

test("invalid, expired and orphaned sessions get a 401 and never hang", async () => {
    const key = new TextEncoder().encode(process.env.JWT_KEY);
    const token = (id, expires) => new SignJWT({ id }).setProtectedHeader({ alg: "HS256" }).setExpirationTime(expires).sign(key);
    const agent = await signUp("student");
    const deletedUser = new mongoose.Types.ObjectId().toString();

    for (const value of ["", "garbage", await token(agent.user._id, "-1m"), await token(deletedUser, "1h"), await token("nope", "1h")]) {
        const me = await request(app).get("/api/user/me").set("Cookie", `token=${value}`);
        assert.deepEqual([me.status, me.body.user], [200, null]);
        const response = await request(app).get("/api/application/get").set("Cookie", `token=${value}`);
        assert.equal(response.status, 401);
        assert.equal(response.body.success, false);
    }
});

test("signing out ends the session, and is not a GET", async () => {
    const agent = await signUp("student");
    assert.equal((await agent.get("/api/user/logout")).status, 404);
    assert.equal((await agent.post("/api/user/logout")).status, 200);
    assert.equal((await agent.get("/api/user/me")).body.user, null);
    assert.equal((await agent.get("/api/application/get")).status, 401);
});

test("repeated wrong passwords are slowed down for that account only", async () => {
    await signUp("student", { email: "target@example.com" });
    await signUp("student", { email: "other@example.com" });
    for (let i = 0; i < 10; i += 1) assert.equal((await signIn("target@example.com", "wrong")).status, 401);

    const blocked = await signIn("target@example.com");
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.success, false);
    assert.equal((await signIn("other@example.com")).status, 200);
});

test("no other spelling of an email gets around its sign-in limit", async () => {
    await signUp("student", { email: "strasse@example.com" });
    // An account from before the migration, which is found through the database's comparison.
    await users().insertOne({ fullname: "Old", email: "Altstrasse@example.com", contact: 9876543210, role: "student", password: await bcrypt.hash(PASSWORD, 4) });
    assert.equal((await signIn("altstrasse@example.com")).status, 200);
    // That comparison ignores or folds all of these.
    for (const email of ["ｓtrasse", "straße", "stra\u034fsse", "stras\ufe0fse", "stra\u200bsse", "stra\u00adsse"]) {
        assert.equal((await signIn(`${email}@example.com`)).status, 401, "the right password doesn't help");
        assert.equal((await signIn(`alt${email}@example.com`)).status, 401, "nor for an old account");
    }
    for (let i = 0; i < 10; i += 1) await signIn(i % 2 ? " STRASSE@example.com " : "strasse@example.com", "wrong");
    assert.equal((await signIn("Strasse@Example.com")).status, 429);
});

test("an old email stored with spaces and capitals signs in after the migration", async () => {
    await users().insertOne({ fullname: "Old", email: " Spaced@Example.com ", contact: 9876543210, role: "student", password: await bcrypt.hash("abc", 4) });
    await migrate({ apply: true });
    assert.equal((await signIn("spaced@example.com", "abc")).status, 200);
});

test("many failed sign-ins from one address are slowed down, and good ones don't count", async () => {
    await signUp("student", { email: "good@example.com" });
    const attempt = (email) => request(app).post("/api/user/login").set("X-Forwarded-For", "203.0.113.50").send({ email, password: PASSWORD });
    app.set("trust proxy", 1);
    try {
        for (let i = 0; i < 3; i += 1) assert.equal((await attempt("good@example.com")).status, 200);
        for (let i = 0; i < 100; i += 1) assert.equal((await attempt("")).status, 400);
        assert.equal((await attempt("good@example.com")).status, 429);
        assert.equal((await signIn("good@example.com")).status, 200, "other addresses are not affected");
    } finally {
        app.set("trust proxy", 0);
    }
});

test("a session ends after a day", async () => {
    const response = await request(app).post("/api/user/register").send(account);
    const [, token] = response.headers["set-cookie"][0].match(/token=([^;]+)/);
    const { iat, exp } = decodeJwt(token);
    assert.equal(exp - iat, 24 * 60 * 60);
});

test("profile changes save, can be cleared, and keep commas in skills", async () => {
    const agent = await signUp("student");
    await agent.put("/api/user/profile/update").field("bio", "Hello").field("skills", JSON.stringify(["C, C++", "SQL", "SQL"]));
    let { profile } = (await agent.get("/api/user/me")).body.user;
    assert.deepEqual([profile.bio, profile.skills], ["Hello", ["C, C++", "SQL"]]);

    await agent.put("/api/user/profile/update").send({ bio: "", skills: [] });
    ({ profile } = (await agent.get("/api/user/me")).body.user);
    assert.deepEqual([profile.bio, profile.skills], ["", []]);
});

test("a profile can't take someone else's email", async () => {
    await signUp("student", { email: "taken@example.com" });
    const agent = await signUp("student");
    assert.equal((await agent.put("/api/user/profile/update").send({ email: "Taken@example.com" })).status, 409);
});

test("a photo at sign up is optional and must be an image", async () => {
    const signUpWith = (file, email) => {
        const form = request(app).post("/api/user/register");
        for (const [name, value] of Object.entries({ ...account, email })) form.field(name, value);
        return form.attach("file", file, "photo.png");
    };
    const response = await signUpWith(files.png, "one@example.com");
    assert.equal(response.status, 201);
    assert.ok(response.body.user.profile.photo.sm);

    const refused = await signUpWith(Buffer.from("<script>"), "two@example.com");
    assert.equal(refused.status, 400);
    assert.ok(refused.body.errors.file);
    assert.equal(await users().countDocuments(), 1);
});
