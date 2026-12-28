import { isValidObjectId } from "mongoose";
import { AppError } from "../utils/errors.js";

const parse = (schema, value) => {
    const result = schema.safeParse(value ?? {});
    if (result.success) return result.data;

    const errors = {};
    for (const issue of result.error.issues) errors[issue.path[0] ?? "form"] ??= issue.message;
    throw new AppError(400, Object.values(errors)[0], errors);
};

// Replaces the body with the checked values, so controllers never see an unexpected type.
export const validateBody = (schema) => (req, res, next) => {
    req.body = parse(schema, req.body);
    next();
};

export const validateQuery = (schema) => (req, res, next) => {
    req.filters = parse(schema, req.query);
    next();
};

// For router.param, so a malformed id is a 404 like any other id that doesn't exist.
export const checkId = (req, res, next, id) => {
    if (typeof id === "string" && id.length === 24 && isValidObjectId(id)) return next();
    next(new AppError(404, "Not found"));
};
