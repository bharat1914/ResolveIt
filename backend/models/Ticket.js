import mongoose from "mongoose";

const categories = [
    "Hardware",
    "Software",
    "Network",
    "Access",
    "Security",
    "Other",
];

const ticketSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        reportedBy: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address."],
        },
        category: {
            type: String,
            required: true,
            trim: true,
            enum: categories,
        },
        priority: {
            type: String,
            required: true,
            trim: true,
            enum: ["Low", "Medium", "High"],
            default: "Medium",
        },
        status: {
            type: String,
            required: true,
            trim: true,
            enum: ["Open", "In Progress", "Resolved"],
            default: "Open",
        },
    },
    { timestamps: true }
);

export default mongoose.model("Ticket", ticketSchema);
