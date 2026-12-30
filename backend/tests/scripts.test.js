import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { app, request, storedFiles } from "./helpers/app.js";
import { companydb } from "../models/company.js";
import { userdb } from "../models/user.js";
import * as live from "../scripts/liveData.js";
import { addSample } from "../scripts/sample.js";
import { requireDevDatabase } from "../scripts/devOnly.js";
import { migrate } from "../scripts/migrate.js";
import { seed } from "../scripts/seed.js";
import * as data from "../scripts/seedData.js";

const { DEMO_PASSWORD, students } = data;

test("seed scripts refuse any database that isn't clearly for development", () => {
    for (const name of [undefined, "", "test", "_dev", "nextstop", "nextstop_dev_live"]) {
        assert.throws(() => requireDevDatabase(name || null), /Refusing/, String(name));
    }
    requireDevDatabase("nextstop_dev");
    requireDevDatabase("nextstop_test");
});

test("the migration changes nothing until asked, and can run twice", async () => {
    const collection = (name) => mongoose.connection.collection(name);
    const [job, applicant, other, disputed] = Array.from({ length: 4 }, () => new mongoose.Types.ObjectId());
    const at = (day) => new Date(2025, 0, day);
    await collection("users").insertMany(["A@x.com", "a@x.com", "Solo@x.com"].map((email) => ({ email })));
    await collection("applications").insertMany([
        { job, applicant, status: "pending", createdAt: at(1) },
        { job, applicant, status: "accepted", createdAt: at(2) },
        { job, applicant: other, status: "pending", createdAt: at(1) },
        { job, applicant: other, status: "pending", createdAt: at(2) },
        { job, applicant: disputed, status: "rejected", createdAt: at(1) },
        { job, applicant: disputed, status: "accepted", createdAt: at(2) }
    ]);
    const snapshot = async () => JSON.stringify([await collection("users").find().toArray(), await collection("applications").find().toArray()]);

    const before = await snapshot();
    const plan = await migrate({ apply: false });
    assert.equal(await snapshot(), before);
    assert.deepEqual([plan.emailsToMark, plan.sharedEmails.length, plan.applicationsToMark, plan.duplicateApplications.length, plan.conflictingApplications.length], [1, 1, 2, 2, 1]);

    await migrate({ apply: true });
    assert.equal(await collection("users").countDocuments(), 3, "no account is deleted");
    const kept = await collection("applications").find({ applicant: { $ne: disputed } }).sort({ status: 1 }).toArray();
    assert.deepEqual(kept.map((application) => application.status), ["accepted", "pending"]);
    assert.deepEqual(kept[1].createdAt, at(1), "the first application is kept");
    assert.equal(await collection("applications").countDocuments({ applicant: disputed }), 2, "a person decides between accepted and rejected");
    assert.equal((await collection("users").findOne({ email: "Solo@x.com" })).emailNormalized, "solo@x.com");

    const again = await migrate({ apply: false });
    assert.deepEqual([again.emailsToMark, again.applicationsToMark, again.duplicateApplications.length], [0, 0, 0]);
    assert.equal((await request(app).get("/api/health")).status, 200);
});

test("seeding stops if the connected database is not for development", async (t) => {
    await userdb.collection.insertOne({ email: "keep@example.com" });
    const { name } = mongoose.connection;
    t.after(() => { mongoose.connection.name = name; });
    mongoose.connection.name = "nextstop";
    await assert.rejects(seed(), /Refusing/);
    assert.equal(await userdb.countDocuments(), 1);
});

test("the seed data loads, and loading it again replaces it", async () => {
    await seed();
    const counts = await seed();
    const { body } = await request(app).get("/api/job/get");
    assert.equal(body.total, counts.jobs);
    const signIn = await request(app).post("/api/user/login").send({ email: students[0].email, password: DEMO_PASSWORD });
    assert.equal(signIn.status, 200);
    assert.equal(signIn.body.user.profile.portfolio.length, students[0].portfolio.length);

    const uploads = data.companies.flatMap(({ gallery }) => [1, ...gallery]).length
        + students.flatMap(({ resume, portfolio = [] }) => [...(resume ? [1] : []), ...portfolio]).length;
    assert.equal((await storedFiles()).length, uploads, "the first run's files are deleted");
});

test("the sample data fills an empty database once, with a private password", async () => {
    for (const password of [undefined, "short", DEMO_PASSWORD]) await assert.rejects(addSample(password), /DEMO_PASSWORD/);

    const password = "a-private-password";
    const [person] = live.students;
    const counts = await addSample(password);
    const { body } = await request(app).get("/api/job/get?limit=50");
    assert.equal(body.total, counts.jobs);
    assert.ok(body.jobs.every((job) => job.picture && job.company.logo));
    await request(app).post("/api/user/login").send({ email: person.email, password: DEMO_PASSWORD }).expect(401);
    await request(app).post("/api/user/login").send({ email: person.email, password }).expect(200);

    await assert.rejects(addSample(password), /not empty/);
    assert.equal(await companydb.countDocuments(), counts.companies);
});
