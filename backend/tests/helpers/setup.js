// Loaded with --import, so it finishes before any test file or app code is read.
// Tests get their own MongoDB in memory and never see a developer's .env.
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server-core";

const mongo = await MongoMemoryServer.create();
const storageDir = await fs.mkdtemp(path.join(os.tmpdir(), "nextstop-test-"));

Object.assign(process.env, {
    NODE_ENV: "test",
    MONGODB_URI: mongo.getUri(),
    DB_NAME: "nextstop_test",
    JWT_KEY: "only-for-tests",
    STORAGE_DRIVER: "local",
    STORAGE_DIR: storageDir,
    CLOUD_NAME: "",
    CLOUDINARY_API_KEY: "",
    CLOUDINARY_API_SECRET: ""
});

export const cleanUp = async () => {
    await mongo.stop();
    await fs.rm(storageDir, { recursive: true, force: true });
};
