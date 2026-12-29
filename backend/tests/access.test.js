import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";
import { app, createCompany, createJob, files, jobDetails, request, signUp } from "./helpers/app.js";

const setup = async () => {
    const [recruiter, rival, student, stranger] = await Promise.all([signUp("recruiter"), signUp("recruiter"), signUp("student"), signUp("student")]);
    const company = await createCompany(recruiter);
    const job = await createJob(recruiter, company);
    const { body } = await student.post(`/api/application/apply/${job._id}`);
    return { recruiter, rival, student, stranger, company, job, application: body.application };
};

test("each role is kept out of the other's actions", async () => {
    const { recruiter, student, company, job, application } = await setup();
    const id = job._id;

    const studentTries = [
        student.post("/api/company/register").send({}),
        student.get("/api/company/get"),
        student.put(`/api/company/update/${company._id}`).send({ name: "Mine" }),
        student.delete(`/api/company/delete/${company._id}`),
        student.post(`/api/company/${company._id}/gallery`).attach("file", files.png, "a.png"),
        student.post("/api/job/post").send({ ...jobDetails, company: company._id }),
        student.put(`/api/job/admin/update/${id}`).send({ title: "Mine" }),
        student.delete(`/api/job/admin/delete/${id}`),
        student.get(`/api/application/applicants/get/${id}`),
        student.put(`/api/application/updatestatus/${application._id}`).send({ status: "accepted" }),
        student.put(`/api/application/viewed/${application._id}`)
    ];
    const recruiterTries = [
        recruiter.post(`/api/application/apply/${id}`),
        recruiter.get("/api/application/get"),
        recruiter.post(`/api/user/saved/${id}`),
        recruiter.post("/api/user/portfolio").field("title", "x").attach("file", files.png, "a.png"),
        recruiter.put("/api/user/profile/update").attach("resume", files.pdf, "cv.pdf")
    ];
    for (const response of await Promise.all([...studentTries, ...recruiterTries])) {
        assert.equal(response.status, 403, `${response.req.method} ${response.req.path}`);
    }
});

test("signed-out visitors can only read public pages", async () => {
    const { company, job, application } = await setup();
    const visitor = request(app);
    for (const path of ["/api/job/get", `/api/job/get/${job._id}`, `/api/company/get/${company._id}`]) {
        assert.equal((await visitor.get(path)).status, 200, path);
    }
    const refused = await Promise.all([
        visitor.get("/api/user/saved"),
        visitor.put("/api/user/profile/update").attach("profilepic", files.png, "a.png"),
        visitor.get("/api/application/get"),
        visitor.get(`/api/application/applicants/get/${job._id}`),
        visitor.post(`/api/application/apply/${job._id}`),
        visitor.put(`/api/application/updatestatus/${application._id}`).send({ status: "accepted" }),
        visitor.delete(`/api/job/admin/delete/${job._id}`)
    ]);
    for (const response of refused) assert.equal(response.status, 401, response.req.path);
});

test("a recruiter can't touch another recruiter's records", async () => {
    const { rival, company, job, application } = await setup();
    const rivalCompany = await createCompany(rival);

    const tries = await Promise.all([
        rival.get(`/api/application/applicants/get/${job._id}`),
        rival.put(`/api/application/updatestatus/${application._id}`).send({ status: "rejected" }),
        rival.put(`/api/application/viewed/${application._id}`),
        rival.put(`/api/company/update/${company._id}`).send({ name: "Taken over" }),
        rival.delete(`/api/company/delete/${company._id}`),
        rival.post(`/api/company/${company._id}/gallery`).attach("file", files.png, "a.png"),
        rival.put(`/api/job/admin/update/${job._id}`).send({ title: "Taken over" }),
        rival.delete(`/api/job/admin/delete/${job._id}`)
    ]);
    for (const response of tries) assert.equal(response.status, 404, `${response.req.method} ${response.req.path}`);

    assert.equal((await rival.post("/api/job/post").send({ ...jobDetails, company: company._id })).status, 403);
    const rivalJob = await createJob(rival, rivalCompany);
    assert.equal((await rival.put(`/api/job/admin/update/${rivalJob._id}`).send({ company: company._id })).status, 403);

    // Nothing was removed on the way to those refusals.
    assert.equal(await mongoose.connection.collection("applications").countDocuments(), 1);
    assert.equal((await request(app).get(`/api/job/get/${job._id}`)).body.job.title, job.title);
});

test("applicant lists hold what a recruiter needs and no password", async () => {
    const { recruiter, student, job } = await setup();
    const response = await recruiter.get(`/api/application/applicants/get/${job._id}`);
    const [application] = response.body.applications;
    assert.equal(application.applicant.email, student.user.email);
    assert.doesNotMatch(response.text, /password|\$2b\$|savedJobs/);
});

test("public responses hold no applicant or owner data", async () => {
    const { student, company, job } = await setup();
    for (const path of ["/api/job/get", `/api/job/get/${job._id}`, `/api/company/get/${company._id}`]) {
        const { text } = await request(app).get(path);
        assert.ok(!text.includes(student.user._id), path);
        assert.doesNotMatch(text, /created_by|userId|"application":|@example/, path);
    }
    assert.equal((await request(app).get(`/api/job/get/${job._id}`)).body.job.applicants, 1);
});

test("a student sees their own application on a job, and others don't", async () => {
    const { student, stranger, job } = await setup();
    const view = async (agent) => (await agent.get(`/api/job/get/${job._id}`)).body.job.myApplication;
    assert.equal((await view(student)).status, "pending");
    assert.equal(await view(stranger), null);
});

test("a resume opens only for its owner and recruiters they applied to", async () => {
    const { recruiter, rival, student, stranger } = await setup();
    await student.put("/api/user/profile/update").attach("resume", files.pdf, "Asha CV.pdf");
    const path = `/api/user/${student.user._id}/resume`;

    for (const agent of [student, recruiter]) {
        const { body } = await agent.get(path);
        assert.equal(body.resume.name, "Asha CV.pdf");
        assert.equal((await request(app).get(body.resume.url)).status, 200);
        assert.equal((await request(app).get(body.resume.url.split("?")[0])).status, 401, "the link needs its signature");
        const download = await request(app).get(body.resume.downloadUrl);
        assert.match(download.headers["content-disposition"], /^attachment/);
    }
    assert.equal((await rival.get(path)).status, 403);
    assert.equal((await stranger.get(path)).status, 403);
    assert.equal((await request(app).get(path)).status, 401);
});

test("an old tab can't change the account that signed in after it", async () => {
    const [first, second] = [await signUp("student"), await signUp("student")];
    const change = (owner) => second.put("/api/user/profile/update").set("X-Account", owner).send({ bio: "Mine" });
    const refused = await change(first.user._id);
    assert.equal(refused.status, 403);
    assert.match(refused.body.message, /Another account/);
    assert.equal((await second.get("/api/user/me")).body.user.profile.bio, "");
    assert.equal((await change(second.user._id)).status, 200);
});

test("a resume link stops working after a few minutes", async (t) => {
    const student = await signUp("student");
    await student.put("/api/user/profile/update").attach("resume", files.pdf, "cv.pdf");
    const { resume } = (await student.get(`/api/user/${student.user._id}/resume`)).body;
    t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 6 * 60 * 1000 });
    assert.equal((await request(app).get(resume.url)).status, 401);
});

test("a resume from the old version still opens", async () => {
    const student = await signUp("student");
    const url = "https://res.cloudinary.example/old.pdf";
    await mongoose.connection.collection("users").updateOne({}, { $set: { "profile.resume": url, "profile.resumeOriginalName": "old.pdf" } });
    const { resume } = (await student.get(`/api/user/${student.user._id}/resume`)).body;
    assert.deepEqual([resume.url, resume.name], [url, "old.pdf"]);
});
