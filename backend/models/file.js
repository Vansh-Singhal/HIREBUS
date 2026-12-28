import mongoose from "mongoose";

// A file held by the storage service. MongoDB keeps only its details.
const fileSchema = mongoose.Schema({
    key: { type: String, required: true },
    kind: { type: String, enum: ["image", "video", "pdf"], required: true },
    // Private files have no url. The storage service issues links that expire.
    url: String,
    width: Number,
    height: Number,
    duration: Number,
    bytes: Number
}, { _id: false });

export default fileSchema;
