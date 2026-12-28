import { z } from "zod";
import { JOB_TYPES } from "../models/job.js";
import { requiredText, textList } from "./fields.js";

const jobFields = z.object({
    title: requiredText("Job title", 120),
    description: requiredText("Description", 5000),
    requirements: textList("Requirements", { min: 1, max: 20, itemMax: 200 }),
    salary: requiredText("Salary", 80),
    location: requiredText("Location", 120),
    jobType: z.enum(JOB_TYPES, { error: "Choose a job type" }),
    experience: requiredText("Experience", 80),
    position: z.coerce.number({ error: "Openings must be a number" })
        .int("Openings must be a whole number")
        .min(1, "There must be at least 1 opening")
        .max(999, "Openings can be up to 999")
});

const id = (message) => z.string({ error: message }).regex(/^[a-f\d]{24}$/i, message);

export const createJobSchema = jobFields.extend({ company: id("Choose a company") });
export const updateJobSchema = createJobSchema.partial();

export const JOB_SORTS = {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    openings: { position: -1, createdAt: -1, _id: -1 },
    title: { title: 1, _id: 1 }
};

const filterText = z.string({ error: "Filters must be text" }).trim().max(100, "That search is too long");

// Links to a search get edited and shared, so an unusable page or sort falls back to the default.
export const jobFiltersSchema = z.object({
    keyword: filterText.default(""),
    location: filterText.default(""),
    jobType: filterText.default("").transform((value) => value.split(",").filter((type) => JOB_TYPES.includes(type))),
    company: id("Unknown company").optional(),
    postedWithin: z.coerce.number().int().min(1).max(365).optional().catch(undefined),
    sort: z.enum(Object.keys(JOB_SORTS)).catch("newest"),
    page: z.coerce.number().int().min(1).max(1000).catch(1),
    limit: z.coerce.number().int().min(1).max(50).catch(12)
});
