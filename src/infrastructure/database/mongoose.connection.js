import mongoose from "mongoose";
import env from "../../config/env.js";

const connectDatabase = async () => {
    try {
        const connection = await mongoose.connect(env.MONGO_URI);

        console.log(
            `MongoDB Connected: ${connection.connection.host}`
        );

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
        throw error;
    }
};

export default connectDatabase;