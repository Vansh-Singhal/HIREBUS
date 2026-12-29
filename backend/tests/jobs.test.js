import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { app, createCompany, createJob, files, jobDetails, request, signUp } from "./helpers/app.js";

const collection = (name) => mongoose.connection.collection(name);
const search = async (query) => (await request(app).get("/api/job/get").query(query)).body;
const titles = ({ jobs }) => jobs.map((job) => job.title);

const postSome = async () => {
    const recruiter = await signUp("recruiter");
    const [river, summit] = [await createCompany(recruiter, { companyName: "River Labs" }), await createCompany(recruiter, { companyName: "Summit" })];
    await createJob(recruiter, river, { title: "backend Engineer", location: "Delhi", position: 1 });
    await createJob(recruiter, summit, { title: "Designer (UI)", jobType: "Internship", requirements: ["Figma"], position: 9 });
    await createJob(recruiter, summit, { title: "Analyst", jobType: "Remote", description: "Work with C++ and data.", position: 2 });
    return { recruiter, river, summit };
};

test("jobs can be searched, filtered, sorted and paged", async () => {
    const { summit } = await postSome();

    assert.deepEqual(titles(await search({})), ["Analyst", "Designer (UI)", "backend Engineer"]);
    assert.deepEqual(titles(await search({ sort: "oldest" })), ["backend Engineer", "Designer (UI)", "Analyst"]);
    assert.deepEqual(titles(await search({ sort: "title" })), ["Analyst", "backend Engineer", "Designer (UI)"]);
    assert.deepEqual(titles(await search({ sort: "openings" })), ["Designer (UI)", "Analyst", "backend Engineer"]);
    assert.deepEqual(titles(await search({ keyword: "river engineer" })), ["backend Engineer"], "words match across fields");
    assert.deepEqual(titles(await search({ keyword: "figma" })), ["Designer (UI)"]);
    assert.deepEqual(titles(await search({ location: "delhi" })), ["backend Engineer"]);
    assert.deepEqual(titles(await search({ jobType: "Internship,Remote" })), ["Analyst", "Designer (UI)"]);
    assert.deepEqual(titles(await search({ company: summit._id, postedWithin: 1 })), ["Analyst", "Designer (UI)"]);

    const page = await search({ limit: 2, page: 2 });
    assert.deepEqual([titles(page), page.total, page.pages], [["backend Engineer"], 3, 2]);

    const filtered = await search({ company: summit._id, jobType: "Remote" });
    const count = (type) => filtered.jobTypes.find((entry) => entry.type === type).count;
    assert.deepEqual([filtered.total, count("Remote"), count("Internship"), count("Full-time")], [1, 1, 1, 0]);
});

test("job types from the old version are counted and can be filtered as Other", async () => {
    await postSome();
    assert.equal((await search({})).jobTypes.length, 5);
    await collection("jobs").updateOne({ title: "Analyst" }, { $set: { jobType: "full time, office" } });

    const { total, jobTypes } = await search({});
    assert.equal(jobTypes.reduce((sum, { count }) => sum + count, 0), total);
    assert.deepEqual(jobTypes.at(-1), { type: "Other", count: 1 });
    assert.deepEqual(titles(await search({ jobType: "Other" })), ["Analyst"]);
    assert.deepEqual(titles(await search({ jobType: "Other,Internship" })), ["Analyst", "Designer (UI)"]);
});

test("a search is plain text, never a pattern or a query", async () => {
    await postSome();
    assert.deepEqual(titles(await search({ keyword: "(" })), ["Designer (UI)"]);
    assert.deepEqual(titles(await search({ keyword: "c++" })), ["Analyst"]);
    assert.deepEqual(titles(await search({ keyword: ".*" })), []);
    assert.equal((await request(app).get("/api/job/get?keyword[$ne]=Analyst")).body.total, 3, "operators are ignored");
    assert.equal((await request(app).get("/api/job/get?keyword=a&keyword=b")).status, 400);
    assert.equal((await search({ keyword: "x".repeat(101) })).success, false);
    assert.equal((await search({ page: "abc", limit: 9999, sort: "nope" })).jobs.length, 3);
});

test("a job keeps commas inside a requirement, and can be edited", async () => {
    const recruiter = await signUp("recruiter");
    const job = await createJob(recruiter, await createCompany(recruiter));
    assert.deepEqual(job.requirements, ["React, Redux", "CSS"]);

    const response = await recruiter.put(`/api/job/admin/update/${job._id}`).send({ title: "Lead", created_by: "x" });
    assert.deepEqual([response.body.job.title, response.body.job.salary], ["Lead", jobDetails.salary]);
    assert.equal((await recruiter.put(`/api/job/admin/update/${job._id}`).send({ position: 0 })).status, 400);
});

test("applying works once, even when sent many times together", async () => {
    const recruiter = await signUp("recruiter");
    const student = await signUp("student");
    const job = await createJob(recruiter, await createCompany(recruiter));

    const attempts = await Promise.all(Array.from({ length: 10 }, () => student.post(`/api/application/apply/${job._id}`)));
    assert.equal(attempts.filter((response) => response.status === 201).length, 1);
    assert.equal(attempts.filter((response) => response.status === 409).length, 9);
    assert.equal(await collection("applications").countDocuments(), 1);
    assert.equal((await student.get(`/api/application/apply/${job._id}`)).status, 404, "applying is not a GET");
});

test("a recruiter's review reaches the student", async () => {
    const recruiter = await signUp("recruiter");
    const student = await signUp("student");
    const job = await createJob(recruiter, await createCompany(recruiter));
    const { application } = (await student.post(`/api/application/apply/${job._id}`)).body;
    const latest = async () => (await student.get("/api/application/get")).body.applications[0];
    const setStatus = (status) => recruiter.put(`/api/application/updatestatus/${application._id}`).send({ status });

    assert.deepEqual([(await latest()).status, (await latest()).viewedAt], ["pending", null]);
    await recruiter.put(`/api/application/viewed/${application._id}`);
    assert.ok((await latest()).viewedAt);

    assert.equal((await setStatus("Accepted")).status, 200);
    assert.deepEqual([(await latest()).status, Boolean((await latest()).decidedAt)], ["accepted", true]);
    assert.equal((await setStatus("pending")).body.application.decidedAt, null);
    assert.equal((await setStatus("hired")).status, 400);

    const [listed] = (await recruiter.get("/api/job/admin/get")).body.jobs;
    assert.deepEqual(listed.applications, { total: 1, pending: 1, accepted: 0, rejected: 0 });
    // Only what a face needs: no email, phone number or resume.
    assert.deepEqual(listed.faces.pending.map((face) => Object.keys(face).sort()), [["isNew", "name", "photo"]]);
    assert.equal(listed.faces.pending[0].isNew, false);
});

test("jobs can be saved, listed newest first, and removed", async () => {
    const { recruiter } = await postSome();
    const student = await signUp("student");
    const [first, second] = (await search({})).jobs;
    await student.post(`/api/user/saved/${first._id}`);
    await student.post(`/api/user/saved/${first._id}`);
    await student.post(`/api/user/saved/${second._id}`);

    const saved = async () => (await student.get("/api/user/saved")).body.jobs.map((job) => job._id);
    assert.deepEqual(await saved(), [second._id, first._id]);
    assert.equal((await student.get(`/api/job/get/${first._id}`)).body.job.saved, true);

    await student.delete(`/api/user/saved/${second._id}`);
    await recruiter.delete(`/api/job/admin/delete/${first._id}`);
    assert.deepEqual(await saved(), []);
    assert.equal((await student.post(`/api/user/saved/${first._id}`)).status, 404);
});

test("deleting a company removes its jobs, applications and bookmarks before answering", async () => {
    const { recruiter, river, summit } = await postSome();
    const student = await signUp("student");
    for (const job of (await search({})).jobs) {
        await student.post(`/api/application/apply/${job._id}`);
        await student.post(`/api/user/saved/${job._id}`);
    }

    const response = await recruiter.delete(`/api/company/delete/${summit._id}`);
    assert.deepEqual(response.body.removed, { jobs: 2, applications: 2 });
    assert.deepEqual([await collection("jobs").countDocuments(), await collection("applications").countDocuments()], [1, 1]);
    assert.equal((await student.get("/api/user/saved")).body.jobs.length, 1);
    assert.equal((await request(app).get(`/api/company/get/${river._id}`)).body.jobs.length, 1);
});

test("records from the old version load with fields and relations missing", async () => {
    const recruiter = await signUp("recruiter");
    const student = await signUp("student");
    const [created_by, applicant, gone] = [recruiter.user._id, student.user._id, undefined].map((id) => new mongoose.Types.ObjectId(id));
    const old = { title: "Old", description: "x", salary: "1", location: "x", jobType: "Full-time", experience: "1", position: 1, created_by, createdAt: new Date() };
    const { insertedId } = await collection("jobs").insertOne({ ...old, company: gone });
    // Duplicates and orphans, as the old version could create.
    await collection("applications").insertMany([
        { job: insertedId, applicant, status: "pending" },
        { job: insertedId, applicant, status: "pending" },
        { job: insertedId, applicant: gone, status: "pending" },
        { job: gone, applicant, status: "accepted" }
    ]);

    assert.equal((await search({})).jobs[0].company, null);
    assert.equal((await recruiter.get("/api/job/admin/get")).body.jobs[0].applications.total, 3);
    const mine = (await student.get("/api/application/get")).body.applications;
    assert.deepEqual([mine.length, mine.filter((application) => application.job).length], [3, 2]);

    const { applications } = (await recruiter.get(`/api/application/applicants/get/${insertedId}`)).body;
    assert.equal(applications.filter((application) => application.applicant === null).length, 1);
    // Changing an old duplicate must not trip the unique index.
    for (const { _id } of applications) {
        assert.equal((await recruiter.put(`/api/application/updatestatus/${_id}`).send({ status: "accepted" })).status, 200);
    }
});

test("a page past the end shows the last one", async () => {
    await postSome();
    const { page, pages, jobs } = await search({ page: 99, limit: 2 });
    assert.deepEqual([page, pages, jobs.length], [2, 2, 1]);
    const companies = (await request(app).get("/api/company/all?page=99")).body;
    assert.deepEqual([companies.page, companies.companies.length], [1, 2]);
});

test("old companies whose names differ only by capitals can both be edited", async () => {
    const recruiter = await signUp("recruiter");
    const company = await createCompany(recruiter, { companyName: "Lake" });
    // As the old version could store them. The new index can't be built over these.
    await collection("companies").dropIndex("name_any_case").catch(() => {});
    await collection("companies").insertOne({ name: "LAKE" });
    const update = (name) => recruiter.put(`/api/company/update/${company._id}`).send({ name, location: "Goa" });
    assert.equal((await update("Lake")).status, 200);
    assert.equal((await update("lake")).status, 409);
    await collection("companies").deleteMany({});
    await mongoose.model("Company").createIndexes();
});

test("a zero byte in a search finds nothing strange", async () => {
    assert.equal((await request(app).get("/api/job/get?keyword=%00")).status, 200);
});

test("every bad request gets a JSON answer", async () => {
    const agent = await signUp("recruiter");
    const cases = [
        [agent.get("/api/job/get/not-an-id"), 404],
        [agent.get("/api/job/get/507f1f77bcf86cd799439011"), 404],
        [agent.get("/api/nothing/here"), 404],
        [agent.get("/api/job/get/%E0%A4%A"), 400],
        [agent.post("/api/job/post").set("Content-Type", "application/json").set("Content-Encoding", "odd").send("{}"), 415],
        [agent.post("/api/company/register").set("Content-Type", "multipart/form-data; boundary=x").send("--x\r\nContent-Dis"), 400],
        [agent.post("/api/company/register").set("Content-Type", "multipart/form-data").send("--x"), 400],
        [agent.post("/api/job/post").set("Content-Type", "application/json").send("{oops"), 400],
        [agent.post("/api/job/post").send({}), 400],
        [agent.post("/api/job/post").send({ title: "x".repeat(200_000) }), 413]
    ];
    for (const [pending, status] of cases) {
        const response = await pending;
        assert.equal(response.status, status, response.req.path);
        assert.equal(response.body.success, false);
        assert.ok(response.body.message);
    }
});

test("anyone can browse companies, with a cover photo and a job count", async () => {
    const recruiter = await signUp("recruiter");
    const mapped = await createCompany(recruiter, { companyName: "Blue Maps" });
    await createCompany(recruiter, { companyName: "amber Books" });
    await createJob(recruiter, mapped);
    await recruiter.post(`/api/company/${mapped._id}/gallery`).attach("file", files.mp4, "tour.mp4").expect(201);
    await recruiter.post(`/api/company/${mapped._id}/gallery`).attach("file", files.png, "desk.png").expect(201);

    const all = await request(app).get("/api/company/all").expect(200);
    assert.deepEqual(all.body.companies.map(({ name, jobCount }) => [name, jobCount]), [["amber Books", 0], ["Blue Maps", 1]]);
    assert.equal(all.body.companies[0].cover, null);
    assert.equal(all.body.companies[1].cover.kind, "image");
    assert.equal(all.body.companies[1].userId, undefined);

    const withPhotos = await request(app).get("/api/company/all?withPhotos=true").expect(200);
    assert.deepEqual(withPhotos.body.companies.map(({ name }) => name), ["Blue Maps"]);
    const searched = await request(app).get("/api/company/all?keyword=book&page=zero").expect(200);
    assert.equal(searched.body.total, 1);
});
