import { jwtVerify, SignJWT } from "jose";
import env from "../config/env.js";

const SESSION_SECONDS = 24 * 60 * 60;
const key = new TextEncoder().encode(env.jwtKey);

export const generateToken = (user) => {
    return new SignJWT({ role: user.role, id: String(user._id) })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime(`${SESSION_SECONDS}s`)
        .sign(key);
};

// Returns the token's contents, or null when it is missing, invalid or expired.
export const readToken = async (token) => {
    try {
        const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
        return payload;
    } catch {
        return null;
    }
};

export const sessionCookie = (req) => ({
    httpOnly: true,
    sameSite: "strict",
    // Local builds run over plain http, where a secure cookie would be dropped.
    secure: env.isProduction || req.secure,
    maxAge: SESSION_SECONDS * 1000
});
