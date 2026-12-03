
import pool from "../config/db.js";

// GET ALL EXPENSES
export const getExpenses = async (req, res) => {
    try {
        const [expenses] = await pool.query(`
            SELECT e.*, b.booking_reference
            FROM expenses e
            JOIN bookings b ON e.booking_id = b.id
            ORDER BY e.created_at DESC
        `);

        res.status(200).json({
            success: true,
            data: expenses
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET EXPENSE BY ID
export const getExpenseById = async (req, res) => {
    try {
        const { id } = req.params;

        const [expenses] = await pool.query(`
            SELECT e.*, b.booking_reference
            FROM expenses e
            JOIN bookings b ON e.booking_id = b.id
            WHERE e.id = ?
        `, [id]);

        if (expenses.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        res.status(200).json({
            success: true,
            data: expenses[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// CREATE EXPENSE
export const createExpense = async (req, res) => {
    try {
        const {
            booking_id,
            expense_type,
            description,
            amount,
            reference_id
        } = req.body;

        const validTypes = ["ROOM", "FOOD", "SERVICE", "OTHER"];

        if (!booking_id || !expense_type || amount === undefined) {
            return res.status(400).json({
                success: false,
                message: "Booking ID, expense type and amount are required"
            });
        }

        if (!validTypes.includes(expense_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid expense type"
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO expenses
            (booking_id, expense_type, description, amount, reference_id)
            VALUES (?, ?, ?, ?, ?)`,
            [
                booking_id,
                expense_type,
                description || null,
                amount,
                reference_id || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Expense created successfully",
            expenseId: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE EXPENSE
export const updateExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            booking_id,
            expense_type,
            description,
            amount,
            reference_id
        } = req.body;

        const validTypes = ["ROOM", "FOOD", "SERVICE", "OTHER"];

        if (!booking_id || !expense_type || amount === undefined) {
            return res.status(400).json({
                success: false,
                message: "Booking ID, expense type and amount are required"
            });
        }

        if (!validTypes.includes(expense_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid expense type"
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        const [result] = await pool.query(
            `UPDATE expenses
            SET booking_id = ?,
                expense_type = ?,
                description = ?,
                amount = ?,
                reference_id = ?
            WHERE id = ?`,
            [
                booking_id,
                expense_type,
                description || null,
                amount,
                reference_id || null,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Expense updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE EXPENSE
export const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            "DELETE FROM expenses WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Expense deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
