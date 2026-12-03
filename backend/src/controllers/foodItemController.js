
import pool from "../config/db.js";

// 1. Get all food items
export const getFoodItems = async (req, res) => {
    try {
        const [items] = await pool.query(`
            SELECT
                fi.*,
                fc.name AS category_name
            FROM food_items fi
            JOIN food_categories fc
                ON fi.category_id = fc.id
            ORDER BY fi.id DESC
        `);

        res.status(200).json({
            success: true,
            data: items
        });

    } catch (error) {
        console.error("Get food items error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch food items"
        });
    }
};


// 2. Get a single food item
export const getFoodItemById = async (req, res) => {
    try {
        const { id } = req.params;

        const [items] = await pool.query(
            `SELECT fi.*, fc.name AS category_name
             FROM food_items fi
             JOIN food_categories fc ON fi.category_id = fc.id
             WHERE fi.id = ?`,
            [id]
        );

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        res.status(200).json({
            success: true,
            data: items[0]
        });

    } catch (error) {
        console.error("Get food item error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch food item"
        });
    }
};


// 3. Create a food item
export const createFoodItem = async (req, res) => {
    try {
        const {
            category_id,
            name,
            description,
            price,
            image_url
        } = req.body;

        if (!category_id || !name || !name.trim() ||
            price === undefined || price === null || price === "") {
            return res.status(400).json({
                success: false,
                message: "Category, name and price are required"
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: "Price must be a valid non-negative number"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO food_items
            (category_id, name, description, price, image_url)
            VALUES (?, ?, ?, ?, ?)`,
            [
                category_id,
                name.trim(),
                description || null,
                price,
                image_url || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Food item created successfully",
            itemId: result.insertId
        });

    } catch (error) {
        console.error("Create food item error:", error);

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                success: false,
                message: "Selected food category does not exist"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to create food item"
        });
    }
};


// 4. Update a food item
export const updateFoodItem = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            category_id,
            name,
            description,
            price,
            image_url,
            status
        } = req.body;

        if (!category_id || !name || !name.trim() ||
            price === undefined || price === null || price === "") {
            return res.status(400).json({
                success: false,
                message: "Category, name and price are required"
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: "Price must be a valid non-negative number"
            });
        }

        if (status && !["AVAILABLE", "UNAVAILABLE"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food item status"
            });
        }

        const [result] = await pool.query(
            `UPDATE food_items
             SET category_id = ?,
                 name = ?,
                 description = ?,
                 price = ?,
                 image_url = ?,
                 status = ?
             WHERE id = ?`,
            [
                category_id,
                name.trim(),
                description || null,
                price,
                image_url || null,
                status || "AVAILABLE",
                id
            ]
        );

        if (result.affectedRows === 0) {
            const [existing] = await pool.query(
                "SELECT id FROM food_items WHERE id = ?",
                [id]
            );

            if (existing.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Food item not found"
                });
            }
        }

        res.status(200).json({
            success: true,
            message: "Food item updated successfully"
        });

    } catch (error) {
        console.error("Update food item error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update food item"
        });
    }
};


// 5. Delete a food item
export const deleteFoodItem = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            "DELETE FROM food_items WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Food item not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Food item deleted successfully"
        });

    } catch (error) {
        console.error("Delete food item error:", error);

        res.status(500).json({
            success: false,
            message: "Could not delete food item. It may be used in an existing order."
        });
    }
};
