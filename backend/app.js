import express from "express";
import compression from "compression";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";

import env from "./config/env.js";
import connectdb, { ensureIndexes } from "./config/mongoose-connection.js";
import { apiNotFound, errorHandler } from "./middlewares/errorHandler.js";
import applicationRouter from "./routes/applicationRouter.js";
import companyRouter from "./routes/companyRouter.js";
import jobRouter from "./routes/jobRouter.js";
import userRouter from "./routes/userRouter.js";

const thisFile = fileURLToPath(import.meta.url);
const dist = path.resolve(path.dirname(thisFile), "../frontend/dist");

const app = express();
app.set("trust proxy", env.trustProxy);

// Media comes from Cloudinary. Private resumes come from its API host.
const cloudinaryMedia = "https://res.cloudinary.com";
const cloudinaryPrivate = "https://api.cloudinary.com";
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "blob:", cloudinaryMedia, cloudinaryPrivate],
            mediaSrc: ["'self'", "blob:", cloudinaryMedia],
            frameSrc: ["'self'", cloudinaryMedia, cloudinaryPrivate],
            connectSrc: ["'self'", cloudinaryMedia, cloudinaryPrivate],
            // React sets style attributes, which this covers.
            styleSrc: ["'self'", "'unsafe-inline'"],
            fontSrc: ["'self'"],
            // Lets a local production build run over plain http.
            upgradeInsecureRequests: null
        }
    },
    crossOriginEmbedderPolicy: false
}));
app.use(compression());
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

// Also tells callers their own address as the server sees it. If that is wrong after
// a deployment, sign-in limits count the wrong visitor: see TRUST_PROXY in the README.
app.get("/api/health", (req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ message: "The API is running", address: req.ip, success: true });
});
if (env.storageDriver === "local") {
    const { serveFile } = await import("./services/storage/local.js");
    app.get("/api/files/:key", serveFile);
}
app.use("/api/user", userRouter);
app.use("/api/company", companyRouter);
app.use("/api/job", jobRouter);
app.use("/api/application", applicationRouter);
app.use("/api", apiNotFound);

// Vite puts a content hash in these names, so they never change. index.html must stay fresh.
app.use("/assets", express.static(path.join(dist, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
app.use(express.static(dist, { index: false, maxAge: "1h" }));
app.use((req, res, next) => {
    if (!["GET", "HEAD"].includes(req.method)) return next();
    res.set("Cache-Control", "no-cache");
    res.sendFile(path.join(dist, "index.html"), (err) => err && next(err));
});

app.use(errorHandler);

const start = async () => {
    try {
        await connectdb();
    } catch (err) {
        console.error("Could not connect to MongoDB, so the server is stopping:", err.message);
        process.exit(1);
    }
    if (env.jwtKey.length < 32 || env.jwtKey === "a-long-random-string") {
        console.warn("JWT_KEY is easy to guess. Use at least 32 random characters, or others could sign in as anyone.");
    }
    app.listen(env.port, (err) => {
        if (err) {
            console.error(`Could not listen on port ${env.port}:`, err.message);
            process.exit(1);
        }
        console.log(`Server running on port ${env.port}`);
    });
    await ensureIndexes();
};

// Tests import the app without starting it.
if (path.resolve(process.argv[1] ?? "") === thisFile) start();

export default app;
