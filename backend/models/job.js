import mongoose from "mongoose";

export const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];

const jobSchema = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    requirements: {
        type: [String],
        required: true
    },
    salary: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    jobType: {
        type: String,
        required: true
    },
    experience: {
        type: String,
        required: true
    },
    position: {
        type: Number,
        required: true
    },
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company",
        required: true
    },
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    // Still written so the previous version of the app can run on the same data.
    // Reads go through the applications collection.
    application: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Application"
    }]
}, { timestamps: true });

jobSchema.index({ createdAt: -1 });
jobSchema.index({ jobType: 1, createdAt: -1 });
jobSchema.index({ company: 1, createdAt: -1 });
jobSchema.index({ created_by: 1, createdAt: -1 });

export const jobdb = mongoose.model("Job", jobSchema);
