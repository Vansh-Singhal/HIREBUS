import { z } from "zod";
import { filterText, optionalText, pageNumber, pageSize, requiredText, webAddress } from "./fields.js";

const website = webAddress("Website").refine(Boolean, "Website is required");

export const createCompanySchema = z.object({
    companyName: requiredText("Company name", 80),
    description: requiredText("Description", 2000),
    website,
    location: requiredText("Location", 120)
});

export const updateCompanySchema = z.object({
    name: requiredText("Company name", 80),
    description: requiredText("Description", 2000),
    website,
    location: requiredText("Location", 120)
}).partial();

export const captionSchema = z.object({
    caption: optionalText("Caption", 140).default("")
});

export const companyFiltersSchema = z.object({
    keyword: filterText.default(""),
    withPhotos: z.stringbool().catch(false),
    page: pageNumber,
    limit: pageSize(24)
});
