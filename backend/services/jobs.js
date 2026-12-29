import { applicationdb } from "../models/application.js";
import { companydb } from "../models/company.js";
import { jobdb } from "../models/job.js";
import { userdb } from "../models/user.js";
import { applicationView, jobView } from "./views.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const contains = (text) => ({ $regex: escapeRegex(text), $options: "i" });

// Every word must appear somewhere in the job or its company's name.
const keywordQuery = (keyword) => Promise.all(
    keyword.split(/\s+/).filter(Boolean).slice(0, 6).map(async (word) => {
        const match = contains(word);
        const companies = await companydb.find({ name: match }).distinct("_id");
        return {
            $or: [
                { title: match },
                { description: match },
                { requirements: match },
                { location: match },
                { company: { $in: companies } }
            ]
        };
    })
);

export const jobQuery = async ({ keyword, location, company, postedWithin }) => {
    const query = {};
    if (keyword) query.$and = await keywordQuery(keyword);
    if (location) query.location = contains(location);
    if (company) query.company = company;
    if (postedWithin) query.createdAt = { $gte: new Date(Date.now() - postedWithin * 24 * 60 * 60 * 1000) };
    return query;
};

// Adds the number of applicants and, for a signed-in student, their own application and saved state.
export const withActivity = async (jobs, viewer = {}) => {
    const ids = jobs.map((job) => job._id);
    const isStudent = viewer.role === "student";
    const [counts, own, user] = await Promise.all([
        applicationdb.aggregate([{ $match: { job: { $in: ids } } }, { $group: { _id: "$job", count: { $sum: 1 } } }]),
        isStudent ? applicationdb.find({ job: { $in: ids }, applicant: viewer.id }).lean() : [],
        isStudent ? userdb.findById(viewer.id).select("savedJobs").lean() : null
    ]);
    const countByJob = new Map(counts.map(({ _id, count }) => [String(_id), count]));
    const ownByJob = new Map(own.map((application) => [String(application.job), application]));
    const saved = new Set((user?.savedJobs ?? []).map(String));

    return jobs.map((job) => ({
        ...jobView(job),
        applicants: countByJob.get(String(job._id)) ?? 0,
        myApplication: applicationView(ownByJob.get(String(job._id))),
        saved: saved.has(String(job._id))
    }));
};

// Deletes jobs with their applications and saved bookmarks. Callers check ownership first.
export const deleteJobs = async (ids) => {
    // Jobs go first, so nobody can apply while their applications are being removed.
    const { deletedCount } = await jobdb.deleteMany({ _id: { $in: ids } });
    const applications = await applicationdb.deleteMany({ job: { $in: ids } });
    await userdb.updateMany({ savedJobs: { $in: ids } }, { $pull: { savedJobs: { $in: ids } } });
    return { jobs: deletedCount, applications: applications.deletedCount };
};
