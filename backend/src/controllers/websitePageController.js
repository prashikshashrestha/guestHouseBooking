
import pool from "../config/db.js";

// GET ALL WEBSITE PAGES
export const getPages = async (req, res) => {
    try {
        const [pages] = await pool.query(
            "SELECT * FROM website_pages ORDER BY created_at DESC"
        );

        res.status(200).json({
            success: true,
            data: pages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET PAGE BY ID
export const getPageById = async (req, res) => {
    try {
        const { id } = req.params;

        const [pages] = await pool.query(
            "SELECT * FROM website_pages WHERE id = ?",
            [id]
        );

        if (pages.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Website page not found"
            });
        }

        res.status(200).json({
            success: true,
            data: pages[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// CREATE WEBSITE PAGE
export const createPage = async (req, res) => {
    try {
        const { title, slug, content, status } = req.body;

        if (!title || !slug) {
            return res.status(400).json({
                success: false,
                message: "Title and slug are required"
            });
        }

        const validStatuses = ["PUBLISHED", "DRAFT"];

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid page status"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO website_pages (title, slug, content, status)
             VALUES (?, ?, ?, ?)`,
            [title, slug, content || null, status || "DRAFT"]
        );

        res.status(201).json({
            success: true,
            message: "Website page created successfully",
            pageId: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.code === "ER_DUP_ENTRY"
                ? "This page slug already exists"
                : error.message
        });
    }
};

// UPDATE WEBSITE PAGE
export const updatePage = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, slug, content, status } = req.body;

        if (!title || !slug) {
            return res.status(400).json({
                success: false,
                message: "Title and slug are required"
            });
        }

        const validStatuses = ["PUBLISHED", "DRAFT"];

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid page status"
            });
        }

        const [result] = await pool.query(
            `UPDATE website_pages
             SET title = ?, slug = ?, content = ?, status = ?
             WHERE id = ?`,
            [title, slug, content || null, status || "DRAFT", id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Website page not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Website page updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.code === "ER_DUP_ENTRY"
                ? "This page slug already exists"
                : error.message
        });
    }
};

// DELETE WEBSITE PAGE
export const deletePage = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            "DELETE FROM website_pages WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Website page not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Website page deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
