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
    // A real company used as an example. Only scripts/demo.js sets this.
    isDemo: Boolean,
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

companySchema.index({ userId: 1 });
// "Lake" and "LAKE" are the same name.
export const ANY_CASE = { locale: "en", strength: 2 };
companySchema.index({ name: 1 }, { name: "name_any_case", unique: true, collation: ANY_CASE });

export const companydb = mongoose.model("Company", companySchema);
