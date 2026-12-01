import { createOrderSvc, getSingleOrderSvc, getUserOrdersSvc } from "../services/orderService.js";

export const createOrder = async (req, res) => {
    const userId = req.user.id;
    const { products } = req.validated.body;
    const order = await createOrderSvc(userId, products);

    res.status(201).json({
        message: "Order created",
        order
    });
}

export const getUserOrders = async (req, res) => {
    const orders = await getUserOrdersSvc(req.user.id);

    res.status(200).json({
        message: "Orders retrieved successfully",
        orders
    })
}

export const getSingleOrder = async (req, res) => {
    const { orderId } = req.validated.params;
    const userId = req.user.id;

    const order = await getSingleOrderSvc(orderId, userId);
    res.status(200).json({
        message: "Order retrieved successfully",
        order
    })
}