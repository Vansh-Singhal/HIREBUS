import dotenv from "dotenv";

// Tests bring their own settings and must never use a real database.
if (process.env.NODE_ENV !== "test") dotenv.config({ quiet: true });

const missing = ["MONGODB_URI", "JWT_KEY"].filter((name) => !process.env[name]);
if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}. See .env.example.`);
}

// Databases for development and tests are named for it.
export const isDevDatabase = (name) => /.+_(dev|test)$/.test(name ?? "");
const isDev = isDevDatabase(process.env.DB_NAME);

const env = {
    mongoUri: process.env.MONGODB_URI,
    // Overrides the database named in MONGODB_URI.
    dbName: process.env.DB_NAME || undefined,
    isDev,
    jwtKey: process.env.JWT_KEY,
    port: Number(process.env.PORT) || 3000,
    isProduction: process.env.NODE_ENV === "production",
    // How many proxies sit in front of the app. Render has one and sets RENDER itself.
    trustProxy: Number(process.env.TRUST_PROXY ?? (process.env.RENDER ? 1 : 0)),
    // "local" keeps uploads on this machine. It is for tests and trying the app without Cloudinary.
    storageDriver: process.env.STORAGE_DRIVER || "cloudinary",
    cloudinary: {
        cloudName: process.env.CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        apiSecret: process.env.CLOUDINARY_API_SECRET,
        folder: process.env.CLOUDINARY_FOLDER || (isDev ? "nextstop-dev" : "nextstop")
    }
};

export default env;
