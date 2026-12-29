import { v2 as cloudinary } from "cloudinary";
import env from "../../config/env.js";
import { VIDEO_SECONDS } from "../../config/limits.js";
import { AppError } from "../../utils/errors.js";

const { cloudName, apiKey, apiSecret, folder: rootFolder } = env.cloudinary;
cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });

const LINK_SECONDS = 5 * 60;
// Three widths for the whole site, because each new size counts against the free plan.
const WIDTHS = { sm: 160, md: 640, lg: 1280 };
// Cloudinary treats a PDF as an image with pages.
const resourceType = (kind) => (kind === "video" ? "video" : "image");

export const saveFile = async (upload, { folder, isPrivate = false, name }) => {
    if (!cloudName || !apiKey || !apiSecret) {
        throw new AppError(503, "File uploads are not set up on this server");
    }

    let result;
    try {
        result = await cloudinary.uploader.upload(upload.path, {
            folder: `${rootFolder}/${folder}`,
            resource_type: resourceType(upload.kind),
            type: isPrivate ? "authenticated" : "upload",
            filename_override: name,
            timeout: 90000
        });
    } catch (err) {
        if (err.http_code === 400) throw new AppError(400, "That file could not be read. Try saving it again or choose another.");
        console.error("Cloudinary upload failed:", err.message);
        throw new AppError(502, "The file could not be stored. Please try again.");
    }

    const file = {
        key: result.public_id,
        kind: upload.kind,
        url: isPrivate ? undefined : result.secure_url,
        width: result.width,
        height: result.height,
        duration: result.duration,
        bytes: result.bytes
    };

    // The length is only known once Cloudinary has read the video. Allow for rounding.
    if (upload.kind === "video" && result.duration > VIDEO_SECONDS + 0.5) {
        await deleteFile(file).catch((err) => console.warn("Could not delete a video that was too long:", err.message));
        throw new AppError(400, `Videos can be up to ${VIDEO_SECONDS} seconds long`);
    }
    return file;
};

const UPLOADED = /^https?:\/\/res\.cloudinary\.com\/([^/]+)\/(image|video)\/upload\/(?:.*\/)?v\d+\/(.+)\.\w+$/;

// A development database may be a copy of the live one. Its records then point at the
// live site's files, so only files in the development folder are ever deleted.
const mayDelete = (key) => !env.isDev || key.startsWith(`${rootFolder}/`);

export const deleteFile = async (file) => {
    if (typeof file === "string") {
        const [, cloud, type, key] = file.match(UPLOADED) ?? [];
        if (cloud !== cloudName || !mayDelete(decodeURIComponent(key))) return;
        await cloudinary.uploader.destroy(decodeURIComponent(key), { resource_type: type, invalidate: true });
        return;
    }
    if (!mayDelete(file.key)) return;
    await cloudinary.uploader.destroy(file.key, {
        resource_type: resourceType(file.kind),
        type: file.url ? "upload" : "authenticated",
        invalidate: true
    });
};

const transform = (url, steps) => url.replace(/(\/(?:image|video)\/upload\/)/, `$1${steps}/`);

export const imageSizes = (url) => Object.fromEntries(
    Object.entries(WIDTHS).map(([size, width]) => [size, transform(url, `c_limit,w_${width},f_auto,q_auto`)])
);

// The frame halfway through. Many videos start on a blank one.
export const videoPoster = (url) => transform(url, `so_50p,c_limit,w_${WIDTHS.md},q_auto`).replace(/\.\w+$/, ".jpg");

export const privateLinks = (file) => {
    const expires = Math.floor(Date.now() / 1000) + LINK_SECONDS;
    const link = (format, options) => cloudinary.utils.private_download_url(file.key, format, {
        resource_type: "image",
        type: "authenticated",
        expires_at: expires,
        ...options
    });
    return {
        url: link("pdf"),
        downloadUrl: link("pdf", { attachment: true }),
        previewUrl: link("jpg"),
        expiresAt: new Date(expires * 1000)
    };
};
