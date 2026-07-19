import { Router } from "express";
import { getAllOrders, updateOrderStatus } from "../../controllers/order.controller";

export const orderRouter = Router()

orderRouter.get("/", getAllOrders)
orderRouter.put("/:id/status", updateOrderStatus)