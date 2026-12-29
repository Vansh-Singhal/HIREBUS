import env from "../../config/env.js";

// The only place that knows where files live. A new provider needs one more
// driver with these five functions.
const driver = env.storageDriver === "local"
    ? await import("./local.js")
    : await import("./cloudinary.js");

// saveFile(upload, { folder, isPrivate, name }) -> file details, as in models/file.js
// imageSizes(url) -> { sm, md, lg } urls, for new files and for urls saved by older versions
// videoPoster(url) -> an image url, or null
// privateLinks(file) -> { url, downloadUrl, previewUrl, expiresAt }
export const { saveFile, imageSizes, videoPoster, privateLinks } = driver;

// Accepts file details or a stored url. The record has already changed by the time
// this runs, so a file that can't be removed is logged and never fails the request.
export const removeFile = async (file) => {
    if (!file) return;
    try {
        await driver.deleteFile(file);
    } catch (err) {
        console.warn("Could not delete a stored file:", err.message);
    }
};
