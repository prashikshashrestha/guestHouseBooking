
import express from "express";

import {
    getSections,
    getSectionsByPage,
    getSectionById,
    createSection,
    updateSection,
    deleteSection
} from "../controllers/websiteSectionController.js";

const router = express.Router();

router.get("/", getSections);
router.get("/page/:pageId", getSectionsByPage);
router.get("/:id", getSectionById);
router.post("/", createSection);
router.put("/:id", updateSection);
router.delete("/:id", deleteSection);

export default router;
