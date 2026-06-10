import mongoose from "mongoose"
import config from "../config/config.js"

export const connectDB = async () => {
    try {
        await mongoose.connect(config.MONGODB_URI)
        console.log("MongoDB connected successfully")
    } catch (error) {
        console.error("MongoDB connection failed", error)
    }
}