import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import ticketRoutes from "./routes/ticketRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/tickets", ticketRoutes);

// Root status endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        message: "ResolveIT backend is running"
    });
});

app.use("/api", (req, res) => {
    res.status(404).json({ error: "API route not found." });
});

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);

    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Malformed JSON request body." });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({ error: "Request body is too large." });
    }

    return res.status(500).json({ error: "An unexpected server error occurred." });
});

// Port configuration
const PORT = process.env.PORT || 5000;

// Start the server
try {
    await connectDB();
    console.log("MongoDB connected");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
} catch (error) {
    console.error(`Startup failed: ${error.message}`);
    process.exit(1);
}
