
import pool from "../config/db.js";

// GET ALL SECTIONS
export const getSections = async (req, res) => {
    try {
        const [sections] = await pool.query(`
            SELECT s.*, p.title AS page_title
            FROM website_sections s
            JOIN website_pages p ON s.page_id = p.id
            ORDER BY s.page_id, s.display_order
        `);

        res.status(200).json({
            success: true,
            data: sections
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SECTIONS BY PAGE ID
export const getSectionsByPage = async (req, res) => {
    try {
        const { pageId } = req.params;

        const [sections] = await pool.query(`
            SELECT * FROM website_sections
            WHERE page_id = ?
            ORDER BY display_order
        `, [pageId]);

        res.status(200).json({
            success: true,
            data: sections
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// GET SINGLE SECTION
export const getSectionById = async (req, res) => {
    try {
        const { id } = req.params;

        const [sections] = await pool.query(
            "SELECT * FROM website_sections WHERE id = ?",
            [id]
        );

        if (sections.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Website section not found"
            });
        }

        res.status(200).json({
            success: true,
            data: sections[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// CREATE SECTION
export const createSection = async (req, res) => {
    try {
        const {
            page_id,
            section_type,
            title,
            content,
            image_url,
            display_order,
            status
        } = req.body;

        if (!page_id) {
            return res.status(400).json({
                success: false,
                message: "Page ID is required"
            });
        }

        const validStatuses = ["ACTIVE", "INACTIVE"];

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid section status"
            });
        }

        const [result] = await pool.query(
            `INSERT INTO website_sections
            (page_id, section_type, title, content, image_url, display_order, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                page_id,
                section_type || null,
                title || null,
                content || null,
                image_url || null,
                display_order ?? 0,
                status || "ACTIVE"
            ]
        );

        res.status(201).json({
            success: true,
            message: "Website section created successfully",
            sectionId: result.insertId
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE SECTION
export const updateSection = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            page_id,
            section_type,
            title,
            content,
            image_url,
            display_order,
            status
        } = req.body;

        if (!page_id) {
            return res.status(400).json({
                success: false,
                message: "Page ID is required"
            });
        }

        const validStatuses = ["ACTIVE", "INACTIVE"];

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid section status"
            });
        }

        const [result] = await pool.query(
            `UPDATE website_sections
            SET page_id = ?,
                section_type = ?,
                title = ?,
                content = ?,
                image_url = ?,
                display_order = ?,
                status = ?
            WHERE id = ?`,
            [
                page_id,
                section_type || null,
                title || null,
                content || null,
                image_url || null,
                display_order ?? 0,
                status || "ACTIVE",
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Website section not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Website section updated successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// DELETE SECTION
export const deleteSection = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            "DELETE FROM website_sections WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Website section not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Website section deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

