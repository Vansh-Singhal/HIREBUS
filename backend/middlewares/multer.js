import fs from "fs/promises";
import os from "os";
import multer from "multer";
import { FILE_BYTES } from "../config/limits.js";
import { AppError } from "../utils/errors.js";
import { detectKind } from "../utils/fileKind.js";

const NAMES = { image: "a JPEG, PNG or WebP image", pdf: "a PDF", video: "an MP4 or WebM video" };
const inMB = (bytes) => `${bytes / 1024 / 1024} MB`;

// Uploads go to disk, so a large video never sits in server memory.
const storage = multer.diskStorage({ destination: os.tmpdir() });

const allFiles = (req) => Object.values(req.files ?? {}).flat();

const removeWhenDone = (req, res, next) => {
    res.on("close", () => {
        for (const file of allFiles(req)) fs.rm(file.path, { force: true }).catch(() => {});
    });
    next();
};

// Usage: acceptUploads({ resume: ["pdf"] }) takes one PDF in the "resume" field.
// Each accepted file gets a `kind`, read from its content and not from its name.
export const acceptUploads = (fields) => {
    const largest = Math.max(...Object.values(fields).flat().map((kind) => FILE_BYTES[kind]));
    const parse = multer({
        storage,
        // Browsers send file names as UTF-8 without saying so.
        defParamCharset: "utf8",
        limits: { fileSize: largest, files: Object.keys(fields).length, fields: 20, fieldSize: 64 * 1024 }
    }).fields(Object.keys(fields).map((name) => ({ name, maxCount: 1 })));

    const parseFiles = (req, res, next) => parse(req, res, (err) => {
        // The parser's own errors, such as a form cut off midway, have no code.
        if (err && !err.code) return next(new AppError(400, "The upload was incomplete. Please try again."));
        if (err?.code !== "LIMIT_FILE_SIZE") return next(err);
        const message = `That file is too large. The limit is ${inMB(largest)}.`;
        next(new AppError(413, message, { [err.field]: message }));
    });

    const checkFiles = async (req, res, next) => {
        // multer leaves out `body` when the request isn't multipart.
        req.body ??= {};
        for (const file of allFiles(req)) {
            const allowed = fields[file.fieldname];
            file.kind = await detectKind(file.path);
            if (!allowed.includes(file.kind)) {
                const message = `Choose ${allowed.map((kind) => NAMES[kind]).join(" or ")}`;
                throw new AppError(400, message, { [file.fieldname]: message });
            }
            if (file.size > FILE_BYTES[file.kind]) {
                const message = `That file is too large. The limit is ${inMB(FILE_BYTES[file.kind])}.`;
                throw new AppError(413, message, { [file.fieldname]: message });
            }
        }
        next();
    };

    return [removeWhenDone, parseFiles, checkFiles];
};
