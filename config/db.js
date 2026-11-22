import mongoose from "mongoose";
import { logger } from "../utils/logger.js";

export const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        logger.info(`MongoDB Connected, host: ${conn.connection.host}`)
    } catch (error) {
        console.error(`MongoDB Connection failed: ${error.message}`);
        process.exit(1)
    }
}