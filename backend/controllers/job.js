import { applicationdb } from "../models/application.js";
import { companydb } from "../models/company.js";
import { JOB_TYPES, jobdb } from "../models/job.js";
import { userdb } from "../models/user.js";
import { deleteJobs, jobQuery, withActivity } from "../services/jobs.js";
import { faceView, galleryView, jobView } from "../services/views.js";
import { AppError } from "../utils/errors.js";
import { pageOf } from "../utils/paging.js";
import { JOB_SORTS, OTHER_TYPE } from "../validators/job.js";

const NO_APPLICATIONS = { total: 0, pending: 0, accepted: 0, rejected: 0 };
// How many faces a job shows for each status.
const FACES = 4;

const owned = (req) => ({ _id: req.params.id, created_by: req.id });

const checkOwnCompany = async (req) => {
    if (await companydb.exists({ _id: req.body.company, userId: req.id })) return;
    const message = "Choose one of your own companies";
    throw new AppError(403, message, { company: message });
};

export const postJob = async (req, res) => {
    await checkOwnCompany(req);
    const job = await jobdb.create({ ...req.body, created_by: req.id });
    await job.populate("company");
    res.status(201).json({ message: "Job posted", job: jobView(job), success: true });
};

export const updateJob = async (req, res) => {
    if (req.body.company) await checkOwnCompany(req);
    const job = await jobdb.findOneAndUpdate(
        owned(req),
        { $set: req.body },
        { returnDocument: "after", runValidators: true }
    ).populate("company");
    if (!job) throw new AppError(404, "Job not found");
    res.json({ message: "Job updated", job: jobView(job), success: true });
};

export const getAllJobs = async (req, res) => {
    const { jobType, sort, limit } = req.filters;
    const base = await jobQuery(req.filters);
    const query = jobType.length
        ? { ...base, $or: [{ jobType: { $in: jobType } }, ...(jobType.includes(OTHER_TYPE) ? [{ jobType: { $nin: JOB_TYPES } }] : [])] }
        : base;

    const { total, pages, page, skip } = pageOf(await jobdb.countDocuments(query), req.filters);
    const [jobs, typeCounts] = await Promise.all([
        // The collation sorts titles without regard to capitals.
        jobdb.find(query).collation({ locale: "en" }).sort(JOB_SORTS[sort]).skip(skip).limit(limit).populate("company").lean(),
        jobdb.aggregate([{ $match: jobdb.find(base).cast(jobdb) }, { $group: { _id: "$jobType", count: { $sum: 1 } } }])
    ]);
    const counts = new Map(JOB_TYPES.map((type) => [type, 0]));
    for (const { _id, count } of typeCounts) {
        const type = JOB_TYPES.includes(_id) ? _id : OTHER_TYPE;
        counts.set(type, (counts.get(type) ?? 0) + count);
    }

    res.json({
        message: "Jobs found",
        jobs: await withActivity(jobs, req),
        total,
        page,
        pages,
        // How many jobs each type would show with the other filters left as they are.
        jobTypes: [...counts].map(([type, count]) => ({ type, count })),
        success: true
    });
};

export const getJobById = async (req, res) => {
    const job = await jobdb.findById(req.params.id).populate("company").lean();
    if (!job) throw new AppError(404, "Job not found");

    const [view] = await withActivity([job], req);
    res.json({
        message: "Job found",
        job: {
            ...view,
            gallery: galleryView(job.company),
            isOwner: String(job.created_by) === String(req.id)
        },
        success: true
    });
};

export const getJobsByAdmin = async (req, res) => {
    const jobs = await jobdb.find({ created_by: req.id }).sort({ createdAt: -1 }).populate("company").lean();
    // For each job and status: how many people, and the newest of them.
    const groups = await applicationdb.aggregate([
        { $match: { job: { $in: jobs.map((job) => job._id) } } },
        { $sort: { createdAt: -1 } },
        { $group: {
            _id: { job: "$job", status: "$status" },
            count: { $sum: 1 },
            newest: { $firstN: { n: FACES, input: { applicant: "$applicant", status: "$status", viewedAt: "$viewedAt" } } }
        } }
    ]);
    const users = await userdb.find({ _id: { $in: groups.flatMap(({ newest }) => newest.map(({ applicant }) => applicant)) } })
        .select("fullname profile.profilepic").lean();
    const userById = new Map(users.map((user) => [String(user._id), user]));

    const byJob = new Map();
    for (const { _id: { job, status }, count, newest } of groups) {
        const { applications, faces } = byJob.get(String(job)) ?? { applications: { ...NO_APPLICATIONS }, faces: {} };
        applications.total += count;
        applications[status] = count;
        faces[status] = newest.flatMap((application) => {
            const user = userById.get(String(application.applicant));
            return user ? [faceView(user, application)] : [];
        });
        byJob.set(String(job), { applications, faces });
    }

    res.json({
        message: "Jobs found",
        jobs: jobs.map((job) => ({
            ...jobView(job),
            ...(byJob.get(String(job._id)) ?? { applications: NO_APPLICATIONS, faces: {} })
        })),
        success: true
    });
};

export const deleteJob = async (req, res) => {
    if (!await jobdb.exists(owned(req))) throw new AppError(404, "Job not found");
    const removed = await deleteJobs([req.params.id]);
    res.json({ message: "Job deleted", removed, success: true });
};
