// Empties the development database and fills it with the fictional data in seedData.js.
//
//   npm run seed
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import connectdb, { ensureIndexes } from "../config/mongoose-connection.js";
import { applicationdb } from "../models/application.js";
import { companydb } from "../models/company.js";
import { jobdb } from "../models/job.js";
import { userdb } from "../models/user.js";
import { removeFile, saveFile } from "../services/storage/index.js";
import { detectKind } from "../utils/fileKind.js";
import env from "../config/env.js";
import { requireDevDatabase } from "./devOnly.js";
import * as seedData from "./seedData.js";

const HOUR = 60 * 60 * 1000;
const hoursAgo = (hours) => new Date(Date.now() - hours * HOUR);

// The files belong to the records about to be deleted.
const removeStoredFiles = async () => {
    const users = await userdb.find().lean();
    const companies = await companydb.find().lean();
    const files = [
        ...users.flatMap(({ profile }) => [profile?.profilepic, profile?.resumeFile, ...(profile?.portfolio ?? []).map((item) => item.file)]),
        ...companies.flatMap((company) => [company.logo, ...(company.gallery ?? []).map((item) => item.file)])
    ].filter(Boolean);
    for (const file of files) await removeFile(file);
};

const upload = async (name, options) => {
    const file = path.join(import.meta.dirname, "media", name);
    return saveFile({ path: file, originalname: path.basename(name), kind: await detectKind(file) }, options);
};

// Keeps the order of the list while its files upload together.
const uploadItems = (items, folder) => Promise.all(
    items.map(async ({ file, ...details }) => ({ ...details, file: await upload(file, { folder }) }))
);

// The database is usable without pictures, so seeding works before uploads are set up.
const canUpload = env.storageDriver === "local" || Boolean(env.cloudinary.apiSecret);

const personMedia = async ({ photo, resume, portfolio = [] }) => (canUpload ? {
    ...(photo && { profilepic: (await upload(photo, { folder: "profile-photos" })).url }),
    ...(resume && {
        resumeFile: await upload(resume, { folder: "resumes", isPrivate: true, name: "resume" }),
        resumeOriginalName: path.basename(resume)
    }),
    portfolio: await uploadItems(portfolio, "portfolios")
} : {});

const companyMedia = async ({ logo, gallery }) => (canUpload ? {
    logo: logo && (await upload(logo, { folder: "company-logos" })).url,
    gallery: await uploadItems(gallery, "company-galleries")
} : {});

// Adds the people, companies, jobs and applications of a data file.
export const fill = async (data, plainPassword) => {
    const password = await bcrypt.hash(plainPassword, 10);
    const addUser = (role) => async ({ bio, skills, email, photo, resume, portfolio, ...person }) => userdb.create({
        ...person,
        role,
        password,
        email,
        emailNormalized: email,
        profile: { bio, skills, ...await personMedia({ photo, resume, portfolio }) }
    });
    const recruiters = await Promise.all(data.recruiters.map(addUser("recruiter")));
    const students = await Promise.all(data.students.map(addUser("student")));

    const jobs = new Map();
    for (const { jobs: openings, recruiter, logo, gallery, ...details } of data.companies) {
        const userId = recruiters[recruiter]._id;
        const company = await companydb.create({ ...details, ...await companyMedia({ logo, gallery }), userId });
        for (const { hoursAgo: age, ...opening } of openings) {
            const job = await jobdb.create({
                location: details.location, ...opening, company: company._id, created_by: userId, createdAt: hoursAgo(age)
            });
            jobs.set(job.title, job);
        }
    }

    for (const [index, title, status, viewed] of data.applications) {
        const job = jobs.get(title);
        // Between the posting and now.
        const age = (Date.now() - job.createdAt) / HOUR;
        const application = await applicationdb.create({
            job: job._id,
            applicant: students[index]._id,
            status,
            enforceUnique: true,
            createdAt: hoursAgo(age * 0.8),
            viewedAt: viewed ? hoursAgo(age * 0.5) : undefined,
            decidedAt: status === "pending" ? undefined : hoursAgo(age * 0.2)
        });
        await jobdb.updateOne({ _id: job._id }, { $push: { application: application._id } });
    }
    for (const [index, title] of data.savedJobs) {
        await userdb.updateOne({ _id: students[index]._id }, { $push: { savedJobs: jobs.get(title)._id } });
    }

    return { users: recruiters.length + students.length, companies: data.companies.length, jobs: jobs.size, applications: data.applications.length };
};

export const seed = async () => {
    // Checked again here, on the database that is really connected.
    requireDevDatabase(mongoose.connection.name);

    await removeStoredFiles();
    for (const model of [applicationdb, jobdb, companydb, userdb]) await model.deleteMany({});
    await ensureIndexes();
    return fill(seedData, seedData.DEMO_PASSWORD);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    requireDevDatabase();
    await connectdb();
    const counts = await seed();
    console.log(`Added ${Object.entries(counts).map(([name, count]) => `${count} ${name}`).join(", ")}.`);
    if (!canUpload) console.log("Pictures were left out, because uploads are not set up. See .env.example.");
    console.log(`Sign in as ${seedData.students[0].email} or ${seedData.recruiters[0].email} with the password "${seedData.DEMO_PASSWORD}".`);
    await mongoose.disconnect();
}
