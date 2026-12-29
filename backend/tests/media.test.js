import assert from "node:assert/strict";
import { test } from "node:test";
import { app, createCompany, files, request, signUp, storedFiles } from "./helpers/app.js";

const MB = 1024 * 1024;
const big = (start, bytes) => Buffer.concat([start, Buffer.alloc(bytes)]);

test("a gallery holds photos and one video, in the order the recruiter picks", async () => {
    const recruiter = await signUp("recruiter");
    const company = await createCompany(recruiter);
    const path = `/api/company/${company._id}/gallery`;

    await recruiter.post(path).field("caption", "Office").attach("file", files.png, "a.png");
    const { gallery } = (await recruiter.post(path).attach("file", files.mp4, "b.mp4")).body.company;
    assert.deepEqual(gallery.map((item) => [item.kind, item.caption]), [["image", "Office"], ["video", ""]]);
    assert.equal((await recruiter.post(path).attach("file", files.mp4, "c.mp4")).status, 409, "only one video");

    const [photo, video] = gallery.map((item) => item._id);
    await recruiter.put(`${path}/order`).send({ order: [video, photo] });
    await recruiter.put(`${path}/${photo}`).send({ caption: "Studio" });
    const publicPage = async () => (await request(app).get(`/api/company/get/${company._id}`)).body.company.gallery;
    assert.deepEqual((await publicPage()).map((item) => [item._id, item.caption]), [[video, ""], [photo, "Studio"]]);
    assert.equal((await recruiter.put(`${path}/order`).send({ order: [video] })).status, 409);

    await recruiter.delete(`${path}/${video}`);
    assert.deepEqual((await publicPage()).map((item) => item._id), [photo]);
    assert.equal((await storedFiles()).length, 1, "the video file was deleted");
    await recruiter.delete(`/api/company/delete/${company._id}`);
    assert.equal((await storedFiles()).length, 0);
});

test("parallel uploads can't pass a limit, and leave no spare files", async () => {
    const recruiter = await signUp("recruiter");
    const company = await createCompany(recruiter);
    const uploads = await Promise.all(Array.from({ length: 12 }, () => (
        recruiter.post(`/api/company/${company._id}/gallery`).attach("file", files.png, "a.png")
    )));
    assert.equal(uploads.filter((response) => response.status === 201).length, 8);
    assert.equal(uploads.filter((response) => response.status === 409).length, 4);
    assert.equal((await storedFiles()).length, 8);
    await recruiter.delete(`/api/company/delete/${company._id}`);
});

test("a portfolio holds six items with one video", async () => {
    const student = await signUp("student");
    const add = (file, name) => student.post("/api/user/portfolio").field("title", "Project").field("link", "example.com/p").attach("file", file, name);

    const first = await add(files.mp4, "a.mp4");
    assert.equal(first.status, 201);
    assert.equal(first.body.user.profile.portfolio[0].link, "https://example.com/p");
    assert.equal((await add(files.mp4, "a.mp4")).status, 409);
    for (let i = 0; i < 5; i += 1) assert.equal((await add(files.png, "a.png")).status, 201);
    assert.equal((await add(files.png, "a.png")).status, 409);

    const { _id } = first.body.user.profile.portfolio[0];
    const edited = await student.put(`/api/user/portfolio/${_id}`).send({ title: "Renamed", description: "New", link: "" });
    assert.deepEqual([edited.body.user.profile.portfolio[0].title, edited.body.user.profile.portfolio[0].link], ["Renamed", ""]);

    const order = edited.body.user.profile.portfolio.map((item) => item._id).reverse();
    const sorted = await student.put("/api/user/portfolio/order").send({ order });
    assert.deepEqual(sorted.body.user.profile.portfolio.map((item) => item._id), order);

    const other = await signUp("student");
    assert.equal((await other.delete(`/api/user/portfolio/${_id}`)).status, 404);
    for (const id of order) assert.equal((await student.delete(`/api/user/portfolio/${id}`)).status, 200);
    assert.equal((await storedFiles()).length, 0);
});

test("portfolio links can't run scripts", async () => {
    const student = await signUp("student");
    const response = await student.post("/api/user/portfolio").field("title", "x").field("link", "javascript:alert(1)").attach("file", files.png, "a.png");
    assert.equal(response.status, 400);
    assert.ok(response.body.errors.link);
    assert.equal((await storedFiles()).length, 0);
});

test("files are checked by content and size", async () => {
    const student = await signUp("student");
    const update = (field, file, name) => student.put("/api/user/profile/update").attach(field, file, name);

    assert.equal((await update("resume", files.png, "cv.pdf")).status, 400, "an image named .pdf");
    assert.equal((await update("profilepic", files.pdf, "me.png")).status, 400, "a PDF named .png");
    assert.equal((await update("profilepic", big(files.png, 5 * MB), "me.png")).status, 413);
    assert.equal((await update("surprise", files.png, "me.png")).status, 400, "an unknown field");
    const photo = await student.post("/api/user/portfolio").field("title", "x").attach("file", big(files.png, 6 * MB), "a.png");
    assert.equal(photo.status, 413, "the photo limit applies where videos are allowed too");
    assert.equal((await storedFiles()).length, 0);
});

test("replacing or removing a photo or resume deletes the old file", async () => {
    const student = await signUp("student");
    const update = () => student.put("/api/user/profile/update").attach("profilepic", files.png, "me.png").attach("resume", files.pdf, "cv.pdf");
    await update();
    const before = await storedFiles();
    const response = await update();
    const now = await storedFiles();
    assert.equal(now.length, 2);
    assert.ok(now.every((name) => !before.includes(name)));
    assert.equal(response.body.user.profile.resume.name, "cv.pdf");

    await student.delete("/api/user/profile/photo");
    const { profile } = (await student.delete("/api/user/profile/resume")).body.user;
    assert.deepEqual([profile.photo, profile.resume, (await storedFiles()).length], [null, null, 0]);
});

test("a resume keeps its name in any language", async () => {
    const student = await signUp("student");
    for (const name of ["cv résumé.pdf", "मेरा बायोडाटा.pdf"]) {
        const { body } = await student.put("/api/user/profile/update").attach("resume", files.pdf, name);
        assert.equal(body.user.profile.resume.name, name);
    }
    await student.delete("/api/user/profile/resume");
});

test("changing a photo many times at once leaves one file", async () => {
    const student = await signUp("student");
    await Promise.all(Array.from({ length: 5 }, () => student.put("/api/user/profile/update").attach("profilepic", files.png, "a.png")));
    assert.equal((await storedFiles()).length, 1);
    await student.delete("/api/user/profile/photo");
});

test("companies created together stop at the limit, and leave no spare logos", async () => {
    const recruiter = await signUp("recruiter");
    for (let i = 0; i < 8; i += 1) await createCompany(recruiter, { companyName: `Early ${i}` });
    const attempts = await Promise.all(Array.from({ length: 12 }, (_, i) => recruiter.post("/api/company/register")
        .field({ companyName: `Late ${i}`, website: "a.co", description: "x", location: "x" }).attach("logo", files.png, "a.png")));
    const created = attempts.filter(({ status }) => status === 201).length;
    const { companies } = (await recruiter.get("/api/company/get")).body;
    assert.deepEqual([created, companies.length, (await storedFiles()).length], [2, 10, 2]);
    for (const { _id } of companies) await recruiter.delete(`/api/company/delete/${_id}`);
});

test("a company is saved with its location and can change its logo", async () => {
    const recruiter = await signUp("recruiter");
    const company = await createCompany(recruiter, { companyName: "River" });
    assert.deepEqual([company.location, company.website, company.logo], ["Pune", "https://example.com", null]);

    const path = `/api/company/update/${company._id}`;
    await recruiter.put(path).attach("logo", files.png, "a.png");
    const response = await recruiter.put(path).field("location", "Goa").attach("logo", files.png, "b.png");
    assert.equal(response.body.company.location, "Goa");
    assert.equal((await storedFiles()).length, 1);

    await createCompany(recruiter, { companyName: "Lake" });
    const taken = await recruiter.put(path).field("name", "Lake").attach("logo", files.png, "c.png");
    assert.equal(taken.status, 409);
    assert.equal((await storedFiles()).length, 1, "the unused logo was deleted");
    assert.equal((await recruiter.put(path).send({ name: "LAKE" })).status, 409);
    assert.equal((await recruiter.put(path).send({ name: "RIVER" })).status, 200, "changing its own capitals is fine");
    assert.equal((await recruiter.post("/api/company/register").send({ companyName: "LAKE", website: "a.co", description: "x", location: "x" })).status, 409);
    await recruiter.delete(`/api/company/delete/${company._id}`);
});
