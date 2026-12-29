import { z } from "zod";

export const requiredText = (label, max) => z.string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} can be up to ${max} characters`);

export const optionalText = (label, max) => z.string({ error: `${label} must be text` })
    .trim()
    .max(max, `${label} can be up to ${max} characters`);

const isWebAddress = (value) => {
    try {
        const { protocol, hostname } = new URL(value);
        return /^https?:$/.test(protocol) && hostname.includes(".");
    } catch {
        return false;
    }
};

// Adds https:// when it is missing. An empty value clears the link.
export const webAddress = (label) => optionalText(label, 300)
    .transform((value) => (!value || /^[a-z]+:/i.test(value) ? value : `https://${value}`))
    .refine((value) => !value || isWebAddress(value), `${label} must be a web address, such as https://example.com`);

// Forms with files can't send arrays, so this also reads a JSON array. Plain text
// is split on commas, as older versions of the app did.
const toList = (value) => {
    if (typeof value !== "string") return value;
    if (value.trim().startsWith("[")) {
        try {
            return JSON.parse(value);
        } catch {
            return null;
        }
    }
    return value.split(",");
};

export const textList = (label, { min = 0, max, itemMax }) => z.preprocess(
    toList,
    z.array(z.string({ error: `${label} must be text` }).trim().max(itemMax, `Each entry can be up to ${itemMax} characters`), { error: `${label} must be a list` })
        .transform((items) => [...new Set(items.filter(Boolean))])
        .refine((items) => items.length >= min, `Add at least ${min} to ${label.toLowerCase()}`)
        .refine((items) => items.length <= max, `${label} can have up to ${max} entries`)
);

export const idList = z.array(z.string().regex(/^[a-f\d]{24}$/i), { error: "The new order must be a list of ids" }).max(20);

export const filterText = z.string({ error: "Filters must be text" }).trim().max(100, "That search is too long")
    // The database refuses a zero byte.
    .transform((value) => value.replace(/\p{Cc}/gu, " ").trim());

// Links to a search get edited and shared, so an unusable page falls back to the default.
export const pageNumber = z.coerce.number().int().min(1).max(1000).catch(1);
export const pageSize = (usual) => z.coerce.number().int().min(1).max(50).catch(usual);
