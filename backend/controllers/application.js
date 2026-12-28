import { applicationdb } from "../models/application.js";
import { jobdb } from "../models/job.js";
import { applicantView, applicationView, jobView } from "../services/views.js";
import { AppError } from "../utils/errors.js";

export const applyJob = async (req, res) => {
    const job = req.params.id;
    const applicant = req.id;

    if (!await jobdb.exists({ _id: job })) throw new AppError(404, "Job not found");
    const alreadyApplied = () => new AppError(409, "You have already applied to this job");
    if (await applicationdb.exists({ job, applicant })) throw alreadyApplied();

    // The unique index settles two applications sent at the same moment.
    const application = await applicationdb.create({ job, applicant, enforceUnique: true })
        .catch((err) => { throw err.code === 11000 ? alreadyApplied() : err; });

    const { matchedCount } = await jobdb.updateOne({ _id: job }, { $addToSet: { application: application._id } });
    if (!matchedCount) {
        // The job was deleted between the check and here.
        await application.deleteOne();
        throw new AppError(404, "Job not found");
    }

    res.status(201).json({ message: "Application sent", application: applicationView(application), success: true });
};

export const getAppliedJobs = async (req, res) => {
    const applications = await applicationdb.find({ applicant: req.id })
        .sort({ createdAt: -1 })
        .populate({ path: "job", populate: "company" })
        .lean();

    res.json({
        message: "Applications found",
        // Older data can hold applications whose job is gone.
        applications: applications.map((application) => ({
            ...applicationView(application),
            job: application.job ? jobView(application.job) : null
        })),
        success: true
    });
};

export const getApplicants = async (req, res) => {
    const job = await jobdb.findOne({ _id: req.params.id, created_by: req.id }).populate("company").lean();
    if (!job) throw new AppError(404, "Job not found");

    const applications = await applicationdb.find({ job: job._id })
        .sort({ createdAt: -1 })
        .populate({ path: "applicant", select: "-password -savedJobs" })
        .lean();

    res.json({
        message: "Applicants found",
        job: jobView(job),
        applications: applications.map((application) => ({
            ...applicationView(application),
            applicant: applicantView(application.applicant)
        })),
        success: true
    });
};

// Finds an application only if it is for one of the signed-in recruiter's jobs.
const findOwnApplication = async (req) => {
    const application = await applicationdb.findById(req.params.id);
    const isOwner = application && await jobdb.exists({ _id: application.job, created_by: req.id });
    if (!isOwner) throw new AppError(404, "Application not found");
    return application;
};

export const updateStatus = async (req, res) => {
    const { status } = req.body;
    const application = await findOwnApplication(req);

    if (application.status !== status) {
        application.status = status;
        application.decidedAt = status === "pending" ? undefined : new Date();
    }
    application.viewedAt ??= new Date();
    await application.save();
    res.json({ message: "Status updated", application: applicationView(application), success: true });
};

export const markViewed = async (req, res) => {
    const application = await findOwnApplication(req);
    if (!application.viewedAt) {
        application.viewedAt = new Date();
        await application.save();
    }
    res.json({ message: "Application opened", application: applicationView(application), success: true });
};
