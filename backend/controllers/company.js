import { COMPANIES_PER_RECRUITER, GALLERY } from "../config/limits.js";
import { ANY_CASE, companydb } from "../models/company.js";
import { jobdb } from "../models/job.js";
import { contains, deleteJobs, withActivity } from "../services/jobs.js";
import { addItem, hasRoom, removeItem, reorderItems } from "../services/mediaList.js";
import { removeFile, saveFile } from "../services/storage/index.js";
import { companyView, galleryView } from "../services/views.js";
import { AppError } from "../utils/errors.js";
import { pageOf } from "../utils/paging.js";

const ownerView = (company) => ({ ...companyView(company), gallery: galleryView(company) });

// Every change goes through this filter, so a record that isn't theirs is never touched.
const owned = (req) => ({ _id: req.params.id, userId: req.id });

// Runs before an upload is read, so files for someone else's company are refused early.
export const requireOwnCompany = async (req, res, next) => {
    if (!await companydb.exists(owned(req))) throw new AppError(404, "Company not found");
    next();
};

const checkNameIsFree = async (name, field, exceptId) => {
    if (!await companydb.exists({ name, _id: { $ne: exceptId } }).collation(ANY_CASE)) return;
    const message = "A company with this name already exists";
    throw new AppError(409, message, { [field]: message });
};

const tooMany = () => new AppError(409, `You can create up to ${COMPANIES_PER_RECRUITER} companies`);

export const registerCompany = async (req, res) => {
    const { companyName, website, description, location } = req.body;
    const logo = req.files?.logo?.[0];

    if (await companydb.countDocuments({ userId: req.id }) >= COMPANIES_PER_RECRUITER) {
        throw tooMany();
    }
    await checkNameIsFree(companyName, "companyName");

    const file = logo && await saveFile(logo, { folder: "company-logos" });
    try {
        const company = await companydb.create({
            name: companyName,
            website,
            description,
            location,
            logo: file?.url,
            userId: req.id
        });
        // Requests sent together can all pass the check above, so the extra ones go again.
        const kept = await companydb.find({ userId: req.id }).sort({ _id: 1 }).limit(COMPANIES_PER_RECRUITER).select("_id").lean();
        if (!kept.some(({ _id }) => _id.equals(company._id))) {
            await companydb.deleteOne({ _id: company._id });
            throw tooMany();
        }
        res.status(201).json({ message: "Company created", company: ownerView(company), success: true });
    } catch (err) {
        await removeFile(file);
        throw err;
    }
};

// Returns a function that gives the number of jobs in one of these companies.
const countJobs = async (companies) => {
    const counts = await jobdb.aggregate([
        { $match: { company: { $in: companies.map((company) => company._id) } } },
        { $group: { _id: "$company", count: { $sum: 1 } } }
    ]);
    const byCompany = new Map(counts.map(({ _id, count }) => [String(_id), count]));
    return (company) => byCompany.get(String(company._id)) ?? 0;
};

export const getCompany = async (req, res) => {
    const companies = await companydb.find({ userId: req.id }).sort({ createdAt: -1 }).lean();
    const jobCount = await countJobs(companies);

    res.json({
        message: "Companies found",
        companies: companies.map((company) => ({ ...ownerView(company), jobCount: jobCount(company) })),
        success: true
    });
};

// The public list of companies, each with the first photo from its gallery.
export const getAllCompanies = async (req, res) => {
    const { keyword, withPhotos, limit } = req.filters;
    const query = {
        ...(keyword && { name: contains(keyword) }),
        ...(withPhotos && { "gallery.file.kind": "image" })
    };
    const { total, pages, page, skip } = pageOf(await companydb.countDocuments(query), req.filters);
    const companies = await companydb.find(query).collation({ locale: "en" }).sort({ name: 1, _id: 1 }).skip(skip).limit(limit).lean();
    const jobCount = await countJobs(companies);

    res.json({
        message: "Companies found",
        companies: companies.map((company) => ({
            ...companyView(company),
            cover: galleryView(company).find((item) => item.kind === "image") ?? null,
            jobCount: jobCount(company)
        })),
        total,
        page,
        pages,
        success: true
    });
};

// The public company page.
export const getCompanyById = async (req, res) => {
    const company = await companydb.findById(req.params.id).lean();
    if (!company) throw new AppError(404, "Company not found");

    const jobs = await jobdb.find({ company: company._id }).populate("company").sort({ createdAt: -1 }).limit(50).lean();
    res.json({
        message: "Company found",
        company: { ...ownerView(company), isOwner: String(company.userId) === String(req.id) },
        jobs: await withActivity(jobs, req),
        success: true
    });
};

export const updateCompany = async (req, res) => {
    const { name, description, website, location } = req.body;
    const logo = req.files?.logo?.[0];
    // Older data can hold two names that differ only by capitals. Both stay editable.
    if (name && !await companydb.exists({ ...owned(req), name })) await checkNameIsFree(name, "name", req.params.id);

    const file = logo && await saveFile(logo, { folder: "company-logos" });
    try {
        const before = await companydb.findOneAndUpdate(
            owned(req),
            { $set: { name, description, website, location, logo: file?.url } },
            { returnDocument: "before", runValidators: true }
        );
        if (!before) throw new AppError(404, "Company not found");
        if (file) await removeFile(before.logo);
    } catch (err) {
        await removeFile(file);
        throw err;
    }
    await sendCompany(req, res, "Company updated");
};

const sendCompany = async (req, res, message, status = 200) => {
    const company = await companydb.findOne(owned(req)).lean();
    res.status(status).json({ message, company: ownerView(company), success: true });
};

export const deleteCompany = async (req, res) => {
    const company = await companydb.findOneAndDelete(owned(req)).lean();
    if (!company) throw new AppError(404, "Company not found");

    const jobIds = await jobdb.find({ company: company._id }).distinct("_id");
    const removed = await deleteJobs(jobIds);
    await Promise.all([company.logo, ...(company.gallery ?? []).map((item) => item.file)].map(removeFile));

    res.json({ message: "Company deleted", removed, success: true });
};

export const addGalleryItem = async (req, res) => {
    const upload = req.files?.file?.[0];
    if (!upload) throw new AppError(400, "Choose a photo or video", { file: "Choose a photo or video" });

    const full = () => new AppError(409, upload.kind === "video"
        ? `A gallery can have ${GALLERY.video} video`
        : `A gallery can have ${GALLERY.image} photos`);
    if (!await hasRoom(companydb, owned(req), "gallery", upload.kind, GALLERY)) throw full();

    const file = await saveFile(upload, { folder: "company-galleries" });
    if (!await addItem(companydb, owned(req), "gallery", { ...req.body, file }, GALLERY)) throw full();
    await sendCompany(req, res, "Added to the gallery", 201);
};

export const updateGalleryItem = async (req, res) => {
    const { matchedCount } = await companydb.updateOne(
        { ...owned(req), "gallery._id": req.params.itemId },
        { $set: { "gallery.$.caption": req.body.caption } }
    );
    if (!matchedCount) throw new AppError(404, "Not found");
    await sendCompany(req, res, "Caption saved");
};

export const reorderGallery = async (req, res) => {
    await reorderItems(companydb, owned(req), "gallery", req.body.order);
    await sendCompany(req, res, "Gallery order saved");
};

export const deleteGalleryItem = async (req, res) => {
    await removeItem(companydb, owned(req), "gallery", req.params.itemId);
    await sendCompany(req, res, "Removed from the gallery");
};
