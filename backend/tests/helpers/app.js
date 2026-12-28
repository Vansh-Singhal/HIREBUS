// The real app on an in-memory MongoDB with local file storage. Run tests with
// `npm test`, which loads setup.js first.
import { after, before, beforeEach } from "node:test";
import fs from "node:fs/promises";
import mongoose from "mongoose";
import request from "supertest";
import app from "../../app.js";
import env from "../../config/env.js";
import connectdb, { ensureIndexes } from "../../config/mongoose-connection.js";
import { cleanUp } from "./setup.js";

// Every test empties the database, so stop unless it is the in-memory one.
if (new URL(env.mongoUri).hostname !== "127.0.0.1" || env.dbName !== "nextstop_test") {
    throw new Error("Tests only run on the in-memory database. Use `npm test`.");
}

before(async () => {
    await connectdb();
    await ensureIndexes();
});
beforeEach(async () => {
    for (const model of Object.values(mongoose.models)) await model.deleteMany({});
});
after(async () => {
    await mongoose.disconnect();
    await cleanUp();
});

export const storedFiles = () => fs.readdir(process.env.STORAGE_DIR);

let count = 0;
export const PASSWORD = "a-good-password";

// Returns a signed-in agent. `agent.user` is the account.
export const signUp = async (role, details = {}) => {
    const agent = request.agent(app);
    count += 1;
    const response = await agent.post("/api/user/register").send({
        fullname: `${role} ${count}`,
        email: `${role}${count}@example.com`,
        contact: "+91 98765 43210",
        password: PASSWORD,
        role,
        ...details
    });
    if (response.status !== 201) throw new Error(`Sign up failed: ${response.text}`);
    agent.user = response.body.user;
    return agent;
};

export const createCompany = async (recruiter, details = {}) => {
    count += 1;
    const response = await recruiter.post("/api/company/register").send({
        companyName: `Company ${count}`,
        website: "example.com",
        description: "We make useful things.",
        location: "Pune",
        ...details
    });
    if (response.status !== 201) throw new Error(`Creating a company failed: ${response.text}`);
    return response.body.company;
};

export const jobDetails = {
    title: "Frontend Engineer",
    description: "Build the interface.",
    requirements: ["React, Redux", "CSS"],
    salary: "₹12 LPA",
    location: "Pune",
    jobType: "Full-time",
    experience: "2 years",
    position: 3
};

export const createJob = async (recruiter, company, details = {}) => {
    const response = await recruiter.post("/api/job/post").send({ ...jobDetails, company: company._id, ...details });
    if (response.status !== 201) throw new Error(`Posting a job failed: ${response.text}`);
    return response.body.job;
};

export const files = {
    png: Buffer.concat([Buffer.from("\x89PNG\r\n\x1a\n", "latin1"), Buffer.alloc(64)]),
    pdf: Buffer.from("%PDF-1.4\n%%EOF"),
    mp4: Buffer.concat([Buffer.from("\0\0\0\x18ftypmp42", "latin1"), Buffer.alloc(64)])
};
export { app, request };
