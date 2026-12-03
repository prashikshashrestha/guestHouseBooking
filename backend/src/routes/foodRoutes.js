
import express from "express";

import {
    getFoodCategories,
    createFoodCategory,
    updateFoodCategory,
    deleteFoodCategory
} from "../controllers/foodController.js";

const router = express.Router();

router.get("/categories", getFoodCategories);
router.post("/categories", createFoodCategory);
router.put("/categories/:id", updateFoodCategory);
router.delete("/categories/:id", deleteFoodCategory);

export default router;

