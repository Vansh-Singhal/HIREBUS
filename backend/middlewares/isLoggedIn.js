import { isValidObjectId } from "mongoose";
import { userdb } from "../models/user.js";
import { readToken } from "../utils/generateToken.js";
import { AppError } from "../utils/errors.js";

// The role comes from the database, so a deleted account's token stops working.
const findSessionUser = async (req) => {
    const session = await readToken(req.cookies.token);
    if (!session || !isValidObjectId(session.id)) return null;
    return userdb.findById(session.id).select("role").lean();
};

const isLoggedIn = async (req, res, next) => {
    const user = await findSessionUser(req);
    if (!user) throw new AppError(401, "Please sign in to continue");
    // The page says whose it is. All tabs share one cookie, so an old tab could otherwise
    // change the account that signed in after it.
    const pageOwner = req.get("X-Account");
    if (pageOwner && pageOwner !== String(user._id)) {
        throw new AppError(403, "Another account has signed in with this browser. Reload the page to continue.");
    }

    req.id = user._id;
    req.role = user.role;
    next();
};

// For public routes that show more to someone who is signed in.
export const optionalLogin = async (req, res, next) => {
    const user = await findSessionUser(req);
    if (user) {
        req.id = user._id;
        req.role = user.role;
    }
    next();
};

// Use after isLoggedIn.
export const requireRole = (role) => (req, res, next) => {
    if (req.role === role) return next();
    next(new AppError(403, `Only ${role}s can do this`));
};

export default isLoggedIn;
