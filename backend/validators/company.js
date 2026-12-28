import { z } from "zod";
import { optionalText, requiredText, webAddress } from "./fields.js";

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
