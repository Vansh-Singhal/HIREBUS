// Prepares data from the previous version (HireBus) for the unique indexes.
//
//   npm run migrate             shows what would change and changes nothing
//   npm run migrate -- --apply  makes the changes
//
// Safe to run more than once. It never deletes an account: accounts that share an
// email are listed for you to sort out, and both can still sign in meanwhile.
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import connectdb, { ensureIndexes } from "../config/mongoose-connection.js";
import { applicationdb } from "../models/application.js";
import { userdb } from "../models/user.js";
import { normalizeEmail } from "../utils/email.js";

const DECIDED = ["accepted", "rejected"];

const planEmails = async () => {
    const users = await userdb.find().select("email emailNormalized").sort({ createdAt: 1 }).lean();
    const byEmail = Map.groupBy(users, (user) => normalizeEmail(user.email));
    const updates = [];
    const shared = [];
    for (const [email, group] of byEmail) {
        if (group.length > 1) shared.push({ email, ids: group.map((user) => String(user._id)) });
        else if (group[0].emailNormalized !== email) updates.push({ _id: group[0]._id, emailNormalized: email });
    }
    return { updates, shared };
};

// Keeps one application per person and job: a decided one if there is one, or else the first.
// When one was accepted and another was not, a person has to choose, so nothing changes.
const planApplications = async () => {
    const applications = await applicationdb.find().sort({ createdAt: 1 }).lean();
    const byPair = Map.groupBy(applications, (application) => `${application.job}:${application.applicant}`);
    const keep = [];
    const remove = [];
    const conflicts = [];
    for (const group of byPair.values()) {
        const decisions = new Set(group.map(({ status }) => status).filter((status) => DECIDED.includes(status)));
        if (decisions.size > 1) {
            conflicts.push(group.map(({ _id, status }) => `${_id} (${status})`));
            continue;
        }
        const kept = group.find((application) => DECIDED.includes(application.status)) ?? group[0];
        if (!kept.enforceUnique) keep.push(kept._id);
        remove.push(...group.filter((application) => application !== kept).map((application) => application._id));
    }
    return { keep, remove, conflicts };
};

export const migrate = async ({ apply }) => {
    const emails = await planEmails();
    const applications = await planApplications();

    if (apply) {
        for (const { _id, emailNormalized } of emails.updates) {
            await userdb.updateOne({ _id }, { emailNormalized }, { timestamps: false });
        }
        await applicationdb.deleteMany({ _id: { $in: applications.remove } });
        await applicationdb.updateMany({ _id: { $in: applications.keep } }, { enforceUnique: true }, { timestamps: false });
        await ensureIndexes();
    }
    return {
        emailsToMark: emails.updates.length,
        sharedEmails: emails.shared,
        applicationsToMark: applications.keep.length,
        duplicateApplications: applications.remove.map(String),
        conflictingApplications: applications.conflicts
    };
};

const main = async () => {
    const apply = process.argv.includes("--apply");
    await connectdb();
    const result = await migrate({ apply });

    console.log(apply ? "Changes made:" : "Dry run. Nothing was changed. This is what --apply would do:");
    console.log(`- mark ${result.emailsToMark} account emails as unique`);
    console.log(`- mark ${result.applicationsToMark} applications as unique`);
    console.log(`- delete ${result.duplicateApplications.length} duplicate applications`);
    for (const id of result.duplicateApplications) console.log(`    ${id}`);
    if (result.conflictingApplications.length) {
        console.log(`- ${result.conflictingApplications.length} people were both accepted and rejected for one job. Not changed, please delete the wrong one:`);
        for (const group of result.conflictingApplications) console.log(`    ${group.join(", ")}`);
    }
    if (result.sharedEmails.length) {
        console.log(`- ${result.sharedEmails.length} emails belong to more than one account. Not changed, please check them:`);
        for (const { ids } of result.sharedEmails) console.log(`    account ids ${ids.join(", ")}`);
    }
    await mongoose.disconnect();
};

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
