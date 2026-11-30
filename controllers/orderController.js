import { createOrderSvc } from "../services/orderService.js";

export const createOrder = async (req, res) => {
    const userId = req.user.id;
    const { products } = req.validated.body;
    const order = await createOrderSvc(userId, products);

    res.status(201).json({
        message: "Order created",
        order
    });
}