import mongoose from "mongoose";
import fileSchema from "./file.js";

const portfolioItemSchema = mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    link: String,
    file: { type: fileSchema, required: true }
});

const userSchema = mongoose.Schema({
    fullname: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    // Set on every new or changed email. Older accounts may lack it, so existing
    // duplicates can't stop the unique index below from being built.
    emailNormalized: String,
    // Older accounts store a number, which Mongoose reads as a string.
    contact: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["student", "recruiter"],
        required: true
    },
    savedJobs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job"
    }],
    profile: {
        bio: String,
        skills: [String],
        // The public link used by resumes uploaded before private storage existed.
        resume: String,
        resumeOriginalName: String,
        resumeFile: fileSchema,
        portfolio: [portfolioItemSchema],
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company"
        },
        profilepic: {
            type: String,
            default: ""
        }
    }
}, { timestamps: true });

userSchema.index(
    { emailNormalized: 1 },
    { unique: true, partialFilterExpression: { emailNormalized: { $type: "string" } } }
);
// Finds older accounts whatever capitals their stored email has.
userSchema.index({ email: 1 }, { name: "email_any_case", collation: { locale: "en", strength: 2 } });

export const userdb = mongoose.model("User", userSchema);
