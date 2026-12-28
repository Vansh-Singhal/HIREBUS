import mongoose from "mongoose";

export const STATUSES = ["pending", "accepted", "rejected"];

const applicationSchema = mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
        required: true
    },
    applicant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: STATUSES,
        default: "pending"
    },
    // When the recruiter first opened the application, and when they decided.
    viewedAt: Date,
    decidedAt: Date,
    // Set on new applications only, so duplicates in older data can't stop the
    // unique index below from being built.
    enforceUnique: Boolean
}, { timestamps: true });

applicationSchema.index(
    { job: 1, applicant: 1 },
    { unique: true, partialFilterExpression: { enforceUnique: true } }
);
applicationSchema.index({ job: 1, createdAt: -1 });
applicationSchema.index({ applicant: 1, createdAt: -1 });

export const applicationdb = mongoose.model("Application", applicationSchema);
