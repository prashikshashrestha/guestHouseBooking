
import pool from "../config/db.js";

// 1. Create a food order
export const createFoodOrder = async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const {
            order_type,
            booking_id,
            guest_id,
            room_id,
            customer_name,
            customer_phone,
            special_instruction,
            items
        } = req.body;

        // Basic validation
        if (!["ROOM", "RESTAURANT"].includes(order_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order type"
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one food item is required"
            });
        }

        for (const item of items) {
            if (
                !Number.isInteger(Number(item.food_item_id)) ||
                Number(item.food_item_id) <= 0 ||
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.quantity) <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Each item needs a valid food_item_id and positive quantity"
                });
            }
        }

        if (order_type === "ROOM" && (!booking_id || !guest_id || !room_id)) {
            return res.status(400).json({
                success: false,
                message: "Room service requires booking, guest and room details"
            });
        }

        if (
            order_type === "RESTAURANT" &&
            !guest_id &&
            !customer_name?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Walk-in customer name is required"
            });
        }

        await connection.beginTransaction();

        // Verify room service booking and room belong together
        if (order_type === "ROOM") {
            const [booking] = await connection.query(
                `SELECT b.id
                 FROM bookings b
                 JOIN booking_rooms br ON br.booking_id = b.id
                 WHERE b.id = ?
                   AND b.guest_id = ?
                   AND br.room_id = ?
                   AND b.status IN ('CONFIRMED', 'CHECKED_IN')`,
                [booking_id, guest_id, room_id]
            );

            if (booking.length === 0) {
                await connection.rollback();

                return res.status(400).json({
                    success: false,
                    message: "Invalid booking, guest or room for room service"
                });
            }
        }

        // Get current food prices and check availability
        const foodIds = [...new Set(items.map(
            item => Number(item.food_item_id)
        ))];

        const placeholders = foodIds.map(() => "?").join(",");

        const [foodItems] = await connection.query(
            `SELECT id, name, price, status
             FROM food_items
             WHERE id IN (${placeholders})`,
            foodIds
        );

        if (
            foodItems.length !== foodIds.length ||
            foodItems.some(item => item.status !== "AVAILABLE")
        ) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: "One or more food items are unavailable or do not exist"
            });
        }

        const foodMap = new Map(
            foodItems.map(item => [item.id, item])
        );

        let totalAmount = 0;

        const orderItems = items.map(item => {
            const food = foodMap.get(Number(item.food_item_id));
            const quantity = Number(item.quantity);
            const unitPrice = Number(food.price);
            const subtotal = Number(
                (unitPrice * quantity).toFixed(2)
            );

            totalAmount += subtotal;

            return {
                food_item_id: food.id,
                quantity,
                unit_price: unitPrice,
                subtotal
            };
        });

        totalAmount = Number(totalAmount.toFixed(2));

        // Create main order
        const [orderResult] = await connection.query(
            `INSERT INTO food_orders
            (
                booking_id,
                guest_id,
                room_id,
                customer_name,
                customer_phone,
                order_type,
                total_amount,
                special_instruction
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                order_type === "ROOM" ? booking_id : null,
                guest_id || null,
                order_type === "ROOM" ? room_id : null,
                customer_name?.trim() || null,
                customer_phone || null,
                order_type,
                totalAmount,
                special_instruction || null
            ]
        );

        const orderId = orderResult.insertId;

        // Insert all food order items
        for (const item of orderItems) {
            await connection.query(
                `INSERT INTO food_order_items
                (order_id, food_item_id, quantity, unit_price, subtotal)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.food_item_id,
                    item.quantity,
                    item.unit_price,
                    item.subtotal
                ]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Food order created successfully",
            orderId,
            totalAmount
        });

    } catch (error) {
        await connection.rollback();

        console.error("Create food order error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create food order"
        });

    } finally {
        connection.release();
    }
};


// 2. Get all food orders
export const getFoodOrders = async (req, res) => {
    try {
        const [orders] = await pool.query(
            `SELECT
                fo.*,
                g.name AS guest_name,
                r.room_number
             FROM food_orders fo
             LEFT JOIN guests g ON fo.guest_id = g.id
             LEFT JOIN rooms r ON fo.room_id = r.id
             ORDER BY fo.created_at DESC`
        );

        res.status(200).json({
            success: true,
            data: orders
        });

    } catch (error) {
        console.error("Get food orders error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch food orders"
        });
    }
};


// 3. Get one food order with its items
export const getFoodOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        const [orders] = await pool.query(
            "SELECT * FROM food_orders WHERE id = ?",
            [id]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Food order not found"
            });
        }

        const [items] = await pool.query(
            `SELECT
                foi.*,
                fi.name AS food_name
             FROM food_order_items foi
             JOIN food_items fi ON foi.food_item_id = fi.id
             WHERE foi.order_id = ?`,
            [id]
        );

        res.status(200).json({
            success: true,
            data: {
                ...orders[0],
                items
            }
        });

    } catch (error) {
        console.error("Get food order error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch food order"
        });
    }
};


// 4. Update food order status
export const updateFoodOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "PENDING",
            "CONFIRMED",
            "PREPARING",
            "READY",
            "DELIVERED",
            "CANCELLED"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food order status"
            });
        }

        const [result] = await pool.query(
            "UPDATE food_orders SET status = ? WHERE id = ?",
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Food order not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Food order status updated successfully"
        });

    } catch (error) {
        console.error("Update food order error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update food order"
        });
    }
};


// 5. Cancel food order
export const cancelFoodOrder = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            `UPDATE food_orders
             SET status = 'CANCELLED'
             WHERE id = ?
             AND status IN ('PENDING', 'CONFIRMED')`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Order not found or can no longer be cancelled"
            });
        }

        res.status(200).json({
            success: true,
            message: "Food order cancelled successfully"
        });

    } catch (error) {
        console.error("Cancel food order error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to cancel food order"
        });
    }
};
