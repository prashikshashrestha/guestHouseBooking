
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import pool from "./src/config/db.js";
import authRoutes from "./src/routes/authRoutes.js";
import foodRoutes from "./src/routes/foodRoutes.js";
import foodItemRoutes from "./src/routes/foodItemRoutes.js";
import foodOrderRoutes from "./src/routes/foodOrderRoutes.js";
import expenseRoutes from "./src/routes/expenseRoutes.js";
import websitePageRoutes from "./src/routes/websitePageRoutes.js";
import websiteSectionRoutes from "./src/routes/websiteSectionRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// HOME ROUTE
app.get("/", (req, res) => {
    res.json({
        message: "Guest House Booking Backend is running!"
    });
});

// DATABASE TEST ROUTE
app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT 1 AS result");

        res.json({
            message: "Database connected successfully!",
            result: rows[0].result
        });
    } catch (error) {
        console.error("Database error:", error);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// HEALTH CHECK ROUTE
app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.status(200).json({
            success: true,
            message: "Backend and database are connected"
        });
    } catch (error) {
        console.error("Database connection error:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// AUTHENTICATION ROUTES
app.use("/api/auth", authRoutes);

// FOOD MANAGEMENT ROUTES
app.use("/api/food", foodRoutes);
app.use("/api/food/items", foodItemRoutes);
app.use("/api/food/orders", foodOrderRoutes);

app.use("/api/expenses", expenseRoutes);

app.use("/api/website/pages", websitePageRoutes);
app.use("/api/website/sections", websiteSectionRoutes);

// START SERVER
const startServer = async () => {
    try {
        await pool.query("SELECT 1");

        console.log("Database connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};

startServer();
