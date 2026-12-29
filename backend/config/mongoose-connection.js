import mongoose from "mongoose";
import env from "./env.js";

const connectdb = async () => {
    await mongoose.connect(env.mongoUri, {
        dbName: env.dbName,
        serverSelectionTimeoutMS: 15000,
        // Gives up on a database that has stopped answering.
        socketTimeoutMS: 30000,
        // ensureIndexes builds them, so one that can't be built never stops the app.
        autoIndex: false
    });
    console.log(`Connected to MongoDB, database "${mongoose.connection.name}"`);
};

// Old data can break a new index. The app still works without it, so this only warns.
export const ensureIndexes = async () => {
    for (const model of Object.values(mongoose.models)) {
        try {
            await model.createIndexes();
        } catch (err) {
            console.warn(`Could not build every index for ${model.modelName}: ${err.message}`);
        }
    }
};

export default connectdb;
