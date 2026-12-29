import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { AppError } from "../utils/errors.js";

const limiter = (options) => rateLimit({
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res, next) => next(new AppError(429, "Too many attempts. Please wait a few minutes and try again.")),
    ...options
});

const MINUTE = 60 * 1000;

// Counts wrong passwords per account, so people who share an address don't block each other.
export const loginLimiter = limiter({
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true,
    // NFKC, because the account lookup treats full-width letters as normal ones.
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}:${String(req.body?.email).normalize("NFKC").trim().toLowerCase()}`
});

// Slows down trying many accounts from one address. Only failures count, because a
// whole campus can share one address.
export const signInLimiter = limiter({ windowMs: 15 * MINUTE, limit: 100, skipSuccessfulRequests: true });
export const signUpLimiter = limiter({ windowMs: 15 * MINUTE, limit: 100 });

// Use after isLoggedIn.
export const uploadLimiter = limiter({ windowMs: 60 * MINUTE, limit: 60, keyGenerator: (req) => String(req.id) });
