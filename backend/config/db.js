import mongoose from "mongoose";

export default async function connectDB() {
    const uri = process.env.MONGODB_URI;

    if (!uri?.trim()) {
        throw new Error("MONGODB_URI is missing or empty.");
    }

    try {
        await mongoose.connect(uri);
    } catch {
        throw new Error("Could not connect to MongoDB. Check your database configuration and network access.");
    }
}
