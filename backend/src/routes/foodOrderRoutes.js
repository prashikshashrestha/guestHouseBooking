
import express from "express";

import {
    createFoodOrder,
    getFoodOrders,
    getFoodOrderById,
    updateFoodOrderStatus,
    cancelFoodOrder
} from "../controllers/foodOrderController.js";

const router = express.Router();

router.post("/", createFoodOrder);
router.get("/", getFoodOrders);
router.get("/:id", getFoodOrderById);
router.put("/:id/status", updateFoodOrderStatus);
router.put("/:id/cancel", cancelFoodOrder);

export default router;
