
import pool from "../config/db.js";

// 1. Get all food categories
export const getFoodCategories = async (req, res) => {
    try {
        const [categories] = await pool.query(
            "SELECT * FROM food_categories ORDER BY id DESC"
        );

        res.status(200).json({
            success: true,
            data: categories
        });

    } catch (error) {
        console.error("Get food categories error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch food categories"
        });
    }
};


// 2. Add a food category
export const createFoodCategory = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        const [result] = await pool.query(
            "INSERT INTO food_categories (name) VALUES (?)",
            [name.trim()]
        );

        res.status(201).json({
            success: true,
            message: "Food category created successfully",
            categoryId: result.insertId
        });

    } catch (error) {
        console.error("Create food category error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create food category"
        });
    }
};


// 3. Update a food category
export const updateFoodCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, status } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        if (status && !["ACTIVE", "INACTIVE"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category status"
            });
        }

        const [result] = await pool.query(
            `UPDATE food_categories
             SET name = ?, status = ?
             WHERE id = ?`,
            [name.trim(), status || "ACTIVE", id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Food category not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Food category updated successfully"
        });

    } catch (error) {
        console.error("Update food category error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update food category"
        });
    }
};


// 4. Delete a food category
export const deleteFoodCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            "DELETE FROM food_categories WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Food category not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Food category deleted successfully"
        });

    } catch (error) {
        console.error("Delete food category error:", error);

        res.status(500).json({
            success: false,
            message: "Could not delete category. It may contain food items."
        });
    }
};

