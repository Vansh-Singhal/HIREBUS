import env, { isDevDatabase } from "../config/env.js";

// Seed and reset scripts delete data, so they only run on a database named for it.
// MongoDB's default database is called "test", which this also refuses.
export const requireDevDatabase = (dbName = env.dbName) => {
    if (!isDevDatabase(dbName)) {
        throw new Error(`Refusing to run: DB_NAME must end in _dev or _test, but it is ${dbName ? `"${dbName}"` : "not set"}.`);
    }
};
