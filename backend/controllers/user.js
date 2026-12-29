import bcrypt from "bcrypt";
import { PORTFOLIO, SAVED_JOBS } from "../config/limits.js";
import { applicationdb } from "../models/application.js";
import { jobdb } from "../models/job.js";
import { userdb } from "../models/user.js";
import { withActivity } from "../services/jobs.js";
import { addItem, hasRoom, removeItem, reorderItems } from "../services/mediaList.js";
import { privateLinks, removeFile, saveFile } from "../services/storage/index.js";
import { selfView } from "../services/views.js";
import { AppError } from "../utils/errors.js";
import { normalizeEmail } from "../utils/email.js";
import { generateToken, sessionCookie } from "../utils/generateToken.js";

const PORTFOLIO_PATH = "profile.portfolio";
const EMAIL_TAKEN = "An account with this email already exists";

const findByEmail = async (email) => {
    const wanted = normalizeEmail(email);
    const [marked, similar] = await Promise.all([
        userdb.find({ emailNormalized: wanted }).lean(),
        // Older accounts, which may have capitals. This also matches other look-alike
        // letters, so the filter below keeps only the same email.
        userdb.find({ email: wanted, emailNormalized: null }).collation({ locale: "en", strength: 2 }).limit(20).lean()
    ]);
    return [...marked, ...similar.filter((user) => normalizeEmail(user.email) === wanted)];
};

// Compared when no account matches, so both cases take the same time.
const unusedHash = bcrypt.hash("no account has this password", 10);

const signIn = async (req, res, user) => {
    res.cookie("token", await generateToken(user), sessionCookie(req));
};

export const registerUser = async (req, res) => {
    const { fullname, email, contact, password, role } = req.body;

    if ((await findByEmail(email)).length) {
        throw new AppError(409, EMAIL_TAKEN, { email: EMAIL_TAKEN });
    }

    let user = await userdb.create({
        fullname,
        email,
        emailNormalized: email,
        contact,
        password: await bcrypt.hash(password, 10),
        role
    });

    // The photo is optional, so a failed upload doesn't undo the new account.
    let message = "Account created";
    const photo = req.files?.file?.[0];
    if (photo) {
        try {
            const { url } = await saveFile(photo, { folder: "profile-photos" });
            user = await userdb.findByIdAndUpdate(user._id, { "profile.profilepic": url }, { returnDocument: "after" });
        } catch (err) {
            console.warn("Signup photo was not saved:", err.message);
            message = "Account created, but your photo couldn't be saved. You can add it from your profile.";
        }
    }

    await signIn(req, res, user);
    res.status(201).json({ message, user: selfView(user), success: true });
};

export const loginUser = async (req, res) => {
    const { email, password } = req.body;
    const candidates = await findByEmail(email);

    // Older data can hold the same email twice, so the password decides which account it is.
    let user = null;
    for (const candidate of candidates) {
        if (await bcrypt.compare(password, candidate.password)) {
            user = candidate;
            break;
        }
    }
    if (!candidates.length) await bcrypt.compare(password, await unusedHash);
    if (!user) throw new AppError(401, "Email or password is incorrect");

    await signIn(req, res, user);
    res.json({ message: `Welcome back, ${user.fullname}`, user: selfView(user), success: true });
};

export const logoutUser = async (req, res) => {
    const { maxAge, ...options } = sessionCookie(req);
    res.clearCookie("token", options).json({ message: "Signed out", success: true });
};

// Asked on every page load, so being signed out is an answer and not an error.
export const getMe = async (req, res) => {
    const user = req.id ? await userdb.findById(req.id).lean() : null;
    res.json({ message: user ? "Signed in" : "Not signed in", user: user && selfView(user), success: true });
};

export const updateProfile = async (req, res) => {
    const { fullname, email, contact, bio, skills } = req.body;
    const photo = req.files?.profilepic?.[0];
    const resume = req.files?.resume?.[0];

    if (resume && req.role !== "student") throw new AppError(403, "Only students can add a resume");

    const current = await userdb.findById(req.id).lean();
    const changes = { fullname, contact, "profile.bio": bio, "profile.skills": skills };
    if (email && email !== current.email.toLowerCase()) {
        const others = (await findByEmail(email)).filter((user) => !user._id.equals(req.id));
        if (others.length) throw new AppError(409, EMAIL_TAKEN, { email: EMAIL_TAKEN });
        changes.email = email;
        changes.emailNormalized = email;
    }

    const saved = [];
    try {
        if (photo) {
            const file = await saveFile(photo, { folder: "profile-photos" });
            saved.push(file);
            changes["profile.profilepic"] = file.url;
        }
        if (resume) {
            const file = await saveFile(resume, { folder: "resumes", isPrivate: true, name: "resume" });
            saved.push(file);
            changes["profile.resumeFile"] = file;
            changes["profile.resumeOriginalName"] = resume.originalname.slice(0, 120);
        }

        // Mongoose leaves out undefined values, so only the fields that were sent change.
        // The files to delete come from the update itself, so changes made together clean up after each other.
        const before = await userdb.findByIdAndUpdate(
            req.id,
            { $set: changes, ...(resume && { $unset: { "profile.resume": 1 } }) },
            { returnDocument: "before", runValidators: true }
        );

        if (photo) await removeFile(before.profile?.profilepic);
        if (resume) await removeFile(before.profile?.resumeFile ?? before.profile?.resume);
    } catch (err) {
        await Promise.all(saved.map(removeFile));
        throw err;
    }
    await sendProfile(req, res, "Profile updated");
};

export const deletePhoto = async (req, res) => {
    const before = await userdb.findByIdAndUpdate(req.id, { "profile.profilepic": "" }, { returnDocument: "before" });
    await removeFile(before.profile?.profilepic);
    await sendProfile(req, res, "Photo removed");
};

export const deleteResume = async (req, res) => {
    const before = await userdb.findByIdAndUpdate(
        req.id,
        { $unset: { "profile.resume": 1, "profile.resumeFile": 1, "profile.resumeOriginalName": 1 } },
        { returnDocument: "before" }
    );
    await removeFile(before.profile?.resumeFile ?? before.profile?.resume);
    await sendProfile(req, res, "Resume removed");
};

const sendProfile = async (req, res, message, status = 200) => {
    const user = await userdb.findById(req.id).lean();
    res.status(status).json({ message, user: selfView(user), success: true });
};

// A student is visible to a recruiter once they have applied to one of that recruiter's jobs.
const canReview = async (recruiterId, studentId) => {
    const jobs = await applicationdb.find({ applicant: studentId }).distinct("job");
    return Boolean(await jobdb.exists({ _id: { $in: jobs }, created_by: recruiterId }));
};

const isMissing = async (url) => {
    try {
        const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(4000) });
        return response.status === 404;
    } catch {
        return false;
    }
};

export const getResume = async (req, res) => {
    const isOwner = String(req.id) === req.params.id;
    if (!isOwner && !(req.role === "recruiter" && await canReview(req.id, req.params.id))) {
        throw new AppError(403, "You can only open the resumes of people who applied to your jobs");
    }

    const user = await userdb.findById(req.params.id).select("profile").lean();
    const { resumeFile, resume: oldUrl, resumeOriginalName } = user?.profile ?? {};
    if (!resumeFile && !oldUrl) throw new AppError(404, "No resume has been added");
    if (!resumeFile && await isMissing(oldUrl)) throw new AppError(410, "This resume file is no longer available");

    const links = resumeFile ? privateLinks(resumeFile) : { url: oldUrl, downloadUrl: null, previewUrl: null, expiresAt: null };
    res.set("Cache-Control", "no-store");
    res.json({
        message: "Resume found",
        resume: { ...links, name: resumeOriginalName || "Resume.pdf" },
        success: true
    });
};

export const addPortfolioItem = async (req, res) => {
    const upload = req.files?.file?.[0];
    if (!upload) throw new AppError(400, "Choose an image or video", { file: "Choose an image or video" });

    const owner = { _id: req.id };
    const full = () => new AppError(409, `A portfolio can have ${PORTFOLIO.total} items, including ${PORTFOLIO.video} video`);
    if (!await hasRoom(userdb, owner, PORTFOLIO_PATH, upload.kind, PORTFOLIO)) throw full();

    const file = await saveFile(upload, { folder: "portfolios" });
    if (!await addItem(userdb, owner, PORTFOLIO_PATH, { ...req.body, file }, PORTFOLIO)) throw full();
    await sendProfile(req, res, "Added to your portfolio", 201);
};

export const updatePortfolioItem = async (req, res) => {
    const { title, description, link } = req.body;
    const { matchedCount } = await userdb.updateOne(
        { _id: req.id, "profile.portfolio._id": req.params.itemId },
        { $set: {
            "profile.portfolio.$.title": title,
            "profile.portfolio.$.description": description,
            "profile.portfolio.$.link": link
        } }
    );
    if (!matchedCount) throw new AppError(404, "Not found");
    await sendProfile(req, res, "Portfolio item updated");
};

export const reorderPortfolio = async (req, res) => {
    await reorderItems(userdb, { _id: req.id }, PORTFOLIO_PATH, req.body.order);
    await sendProfile(req, res, "Portfolio order saved");
};

export const deletePortfolioItem = async (req, res) => {
    await removeItem(userdb, { _id: req.id }, PORTFOLIO_PATH, req.params.itemId);
    await sendProfile(req, res, "Portfolio item removed");
};

export const getSavedJobs = async (req, res) => {
    const { savedJobs = [] } = await userdb.findById(req.id).select("savedJobs").lean();
    const jobs = await jobdb.find({ _id: { $in: savedJobs } }).populate("company").lean();
    // Most recently saved first.
    const position = new Map(savedJobs.map((id, index) => [String(id), index]));
    jobs.sort((a, b) => position.get(String(b._id)) - position.get(String(a._id)));
    res.json({ message: "Saved jobs found", jobs: await withActivity(jobs, req), success: true });
};

export const saveJob = async (req, res) => {
    if (!await jobdb.exists({ _id: req.params.id })) throw new AppError(404, "Job not found");
    const { matchedCount } = await userdb.updateOne(
        { _id: req.id, [`savedJobs.${SAVED_JOBS - 1}`]: { $exists: false } },
        { $addToSet: { savedJobs: req.params.id } }
    );
    if (!matchedCount) throw new AppError(409, `You can save up to ${SAVED_JOBS} jobs`);
    res.json({ message: "Job saved", saved: true, success: true });
};

export const unsaveJob = async (req, res) => {
    await userdb.updateOne({ _id: req.id }, { $pull: { savedJobs: req.params.id } });
    res.json({ message: "Job removed from your saved list", saved: false, success: true });
};
