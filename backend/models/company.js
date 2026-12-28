import mongoose from "mongoose";
import fileSchema from "./file.js";

const galleryItemSchema = mongoose.Schema({
    caption: String,
    file: { type: fileSchema, required: true }
});

const companySchema = mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: String,
    website: String,
    location: String,
    logo: String,
    gallery: [galleryItemSchema],
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

companySchema.index({ userId: 1 });

export const companydb = mongoose.model("Company", companySchema);
