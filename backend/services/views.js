// Builds what the API sends. Listing the fields here, rather than sending whole
// documents, is what keeps password hashes and private files out of responses.
import { imageSizes, videoPoster } from "./storage/index.js";

const photo = (url) => (url ? imageSizes(url) : null);

const media = (item) => ({
    _id: item._id,
    kind: item.file.kind,
    width: item.file.width,
    height: item.file.height,
    duration: item.file.duration,
    ...(item.file.kind === "video"
        ? { url: item.file.url, poster: videoPoster(item.file.url) }
        : { sizes: imageSizes(item.file.url) })
});

const portfolioView = (profile) => (profile?.portfolio ?? []).map((item) => ({
    ...media(item),
    title: item.title,
    description: item.description,
    link: item.link
}));

const personView = (user) => ({
    _id: user._id,
    fullname: user.fullname,
    email: user.email,
    contact: String(user.contact ?? ""),
    role: user.role,
    profile: {
        bio: user.profile?.bio ?? "",
        skills: user.profile?.skills ?? [],
        photo: photo(user.profile?.profilepic),
        portfolio: portfolioView(user.profile),
        // The file itself comes from GET /api/user/:id/resume.
        resume: user.profile?.resumeFile || user.profile?.resume
            ? { name: user.profile.resumeOriginalName || "Resume.pdf" }
            : null
    }
});

// For the signed-in person.
export const selfView = personView;

// For a recruiter, once this person has applied to one of their jobs.
export const applicantView = (user) => (user ? personView(user) : null);

export const companyView = (company) => (company ? {
    _id: company._id,
    name: company.name,
    description: company.description ?? "",
    website: company.website ?? "",
    location: company.location ?? "",
    logo: photo(company.logo),
    isDemo: Boolean(company.isDemo),
    createdAt: company.createdAt
} : null);

export const galleryView = (company) => (company?.gallery ?? []).map((item) => ({
    ...media(item),
    caption: item.caption ?? ""
}));

// A picture for the job, from its company's gallery. Going by the id gives jobs at one
// company different pictures, and each job the same one everywhere.
const pictureFor = (job) => {
    const photos = galleryView(job.company).filter((item) => item.kind === "image");
    return photos[parseInt(String(job._id).slice(-6), 16) % photos.length] ?? null;
};

// Someone who applied, as small as a list of faces needs.
export const faceView = (user, application) => ({
    name: user.fullname,
    photo: photo(user.profile?.profilepic),
    isNew: application.status === "pending" && !application.viewedAt
});

export const jobView = (job) => ({
    _id: job._id,
    title: job.title,
    description: job.description,
    requirements: job.requirements ?? [],
    salary: job.salary,
    location: job.location,
    jobType: job.jobType,
    experience: job.experience,
    position: job.position ?? 1,
    company: companyView(job.company),
    picture: pictureFor(job),
    createdAt: job.createdAt
});

export const applicationView = (application) => (application ? {
    _id: application._id,
    status: application.status,
    createdAt: application.createdAt,
    viewedAt: application.viewedAt ?? null,
    decidedAt: application.decidedAt ?? null
} : null);
