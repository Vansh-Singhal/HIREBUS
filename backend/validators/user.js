import { z } from "zod";
import { idList, optionalText, requiredText, textList, webAddress } from "./fields.js";

const email = z.string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .max(254, "Email is too long")
    .pipe(z.email("Enter a valid email address"));

const contact = z.string({ error: "Phone number is required" })
    .trim()
    .regex(/^\+?[\d\s().-]{7,20}$/, "Enter a valid phone number")
    .refine((value) => value.replace(/\D/g, "").length >= 7, "Enter a valid phone number");

// bcrypt only reads the first 72 bytes.
const newPassword = z.string({ error: "Password is required" })
    .min(8, "Use at least 8 characters")
    .refine((value) => Buffer.byteLength(value) <= 72, "Password is too long");

export const registerSchema = z.object({
    fullname: requiredText("Full name", 80),
    email,
    contact,
    password: newPassword,
    role: z.enum(["student", "recruiter"], { error: "Choose whether you are a student or a recruiter" })
});

// Older accounts may break the current rules, so signing in only checks the types.
export const loginSchema = z.object({
    email: z.string({ error: "Email is required" }).trim().min(1, "Email is required").max(254)
        // Invisible characters would let one account look like many to the sign-in limit.
        .regex(/^\P{C}*$/u, "Enter a valid email address"),
    password: z.string({ error: "Password is required" }).min(1, "Password is required").max(1000)
});

export const profileSchema = z.object({
    fullname: requiredText("Full name", 80),
    email,
    contact,
    bio: optionalText("Bio", 1000),
    skills: textList("Skills", { max: 30, itemMax: 40 })
}).partial();

export const portfolioItemSchema = z.object({
    title: requiredText("Title", 80),
    description: optionalText("Description", 400).optional(),
    link: webAddress("Link").optional()
});

export const orderSchema = z.object({ order: idList });
