// Keeps uploads in a folder on this machine, for tests and for trying the app
// without a Cloudinary account. Not for a real deployment.
import { createHmac, randomUUID, timingSafeEqual } from "crypto";
import fs from "fs/promises";
import os from "os";
import path from "path";
import env from "../../config/env.js";

const ROOT = path.resolve(process.env.STORAGE_DIR || path.join(os.tmpdir(), "nextstop-files"));
const LINK_SECONDS = 5 * 60;
const EXTENSIONS = { image: ".img", video: ".vid", pdf: ".pdf" };
// Browsers read the real image format from the file itself.
const TYPES = { ".img": "image/png", ".vid": "video/mp4", ".pdf": "application/pdf" };

const sign = (key, expires) => createHmac("sha256", env.jwtKey).update(`${key}:${expires}`).digest("hex");
const keyFromUrl = (url) => url.split("/api/files/")[1]?.split("?")[0];

export const saveFile = async (upload, { isPrivate = false }) => {
    const key = `${isPrivate ? "private-" : ""}${randomUUID()}${EXTENSIONS[upload.kind]}`;
    await fs.mkdir(ROOT, { recursive: true });
    await fs.copyFile(upload.path, path.join(ROOT, key));
    return { key, kind: upload.kind, url: isPrivate ? undefined : `/api/files/${key}`, bytes: upload.size };
};

export const deleteFile = async (file) => {
    const key = typeof file === "string" ? keyFromUrl(file) : file.key;
    if (key) await fs.rm(path.join(ROOT, path.basename(key)), { force: true });
};

export const imageSizes = (url) => ({ sm: url, md: url, lg: url });
export const videoPoster = () => null;

export const privateLinks = (file) => {
    const expires = Math.floor(Date.now() / 1000) + LINK_SECONDS;
    const url = `/api/files/${file.key}?expires=${expires}&signature=${sign(file.key, expires)}`;
    return {
        url,
        downloadUrl: `${url}&download=1`,
        previewUrl: null,
        expiresAt: new Date(expires * 1000)
    };
};

// Express handler for the urls above.
export const serveFile = async (req, res, next) => {
    const key = path.basename(req.params.key);
    if (key.startsWith("private-")) {
        const { expires, signature } = req.query;
        const expected = Buffer.from(sign(key, expires));
        const given = Buffer.from(String(signature));
        const valid = given.length === expected.length && timingSafeEqual(given, expected);
        if (!valid || Number(expires) * 1000 < Date.now()) {
            return res.status(401).json({ message: "This link has expired", success: false });
        }
    }
    if (req.query.download) res.attachment("resume.pdf");
    res.type(TYPES[path.extname(key)] ?? "application/octet-stream");
    res.sendFile(path.join(ROOT, key), (err) => err && next());
};
