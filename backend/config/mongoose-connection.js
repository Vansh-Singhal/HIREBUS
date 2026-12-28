import mongoose from "mongoose";
import debug from "debug";

const dbgr = debug("development:mongoose-connection");

// DB_NAME overrides the database named in MONGODB_URI. Without it the app
// uses the database from the connection string.
let connectdb = async () => {
    try{
        const dbName = process.env.DB_NAME;
        await mongoose.connect(process.env.MONGODB_URI, dbName ? { dbName } : {});
        dbgr(`Connection to mongoDB successful (${mongoose.connection.name})`);
    }
    catch(err){
        dbgr(err.message);
    }
};

export default connectdb;
