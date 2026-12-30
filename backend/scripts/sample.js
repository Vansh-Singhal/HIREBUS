// Fills a new, empty database with the sample data for the live site. It never deletes
// anything, and it stops if there is already an account, a company or a job.
//
//   npm run sample
//
// It uses the settings in .env.production, and those in .env for anything missing there.
// DEMO_PASSWORD is the password of every sample account. Keep it private: the recruiters'
// accounts see the details of everyone who applies to their jobs.
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import connectdb, { ensureIndexes } from "../config/mongoose-connection.js";
import { companydb } from "../models/company.js";
import { jobdb } from "../models/job.js";
import { userdb } from "../models/user.js";
import * as data from "./liveData.js";
import { fill } from "./seed.js";
import { DEMO_PASSWORD } from "./seedData.js";

export const addSample = async (password) => {
    if (!password || password.length < 12 || password === DEMO_PASSWORD) {
        throw new Error("Set DEMO_PASSWORD to a private password of at least 12 characters.");
    }
    for (const model of [userdb, companydb, jobdb]) {
        if (await model.exists({})) throw new Error(`Refusing to run: "${mongoose.connection.name}" is not empty.`);
    }
    await ensureIndexes();
    return fill(data, password);
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    await connectdb();
    try {
        const counts = await addSample(process.env.DEMO_PASSWORD);
        console.log(`Added ${Object.entries(counts).map(([name, count]) => `${count} ${name}`).join(", ")}.`);
    } finally {
        await mongoose.disconnect();
    }
}
