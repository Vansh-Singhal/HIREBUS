import { AppError } from "../utils/errors.js";

export const apiNotFound = (req, res, next) => {
    next(new AppError(404, `No API route for ${req.method} ${req.baseUrl}${req.path}`));
};

const DUPLICATES = {
    emailNormalized: "An account with this email already exists",
    name: "A company with this name already exists"
};

// Turns known library errors into a client error. Anything else is a server fault.
const toAppError = (err) => {
    if (err instanceof AppError) return err;

    if (err.name === "ValidationError") {
        const errors = Object.fromEntries(
            Object.entries(err.errors).map(([field, fieldError]) => [field, fieldError.message])
        );
        return new AppError(400, "Some fields are not valid", errors);
    }
    if (err.name === "CastError") return new AppError(400, `Invalid ${err.path}`);
    if (err.code === 11000) {
        return new AppError(409, DUPLICATES[Object.keys(err.keyPattern ?? {})[0]] ?? "That record already exists");
    }
    if (err.name === "MulterError") {
        return new AppError(err.code === "LIMIT_FILE_SIZE" ? 413 : 400, err.message);
    }
    if (err.type === "entity.parse.failed") return new AppError(400, "The request body is not valid JSON");
    if (err.type === "entity.too.large") return new AppError(413, "The request is too large");
    // Express uses this for a missing file. Its message holds the path on disk.
    if (err.status === 404) return new AppError(404, "Not found");
    // Express and its parsers mark other bad requests this way, such as a broken address.
    if (err.status >= 400 && err.status < 500) return new AppError(err.status, "The request could not be read");
    return null;
};

// Express recognises an error handler by its four arguments.
export const errorHandler = (err, req, res, next) => {
    const known = toAppError(err);

    if (!known) console.error(`${req.method} ${req.originalUrl} failed:`, err);
    if (res.headersSent) return next(err);

    return res.status(known?.status ?? 500).json({
        message: known?.message ?? "Something went wrong on our side. Please try again.",
        ...(known?.errors && { errors: known.errors }),
        success: false
    });
};
