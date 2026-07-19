import prisma from "@repo/db";
import { DatabaseError, validateSchema } from "@repo/errorhandler";
import { AcceptedResponse, asyncHandler, OkResponse } from "@repo/responsehandler";
import { ObjectIdSchema, OrderStatusSchema } from "@repo/types";
import { NextFunction, Request, Response } from "express";

export const getAllOrders = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const orders = await prisma.order.findMany({

        include: {
            user: true,
            item: {
                include: {
                    product: true
                }
            },
        }
    }).catch((err) => {
        console.error("Error fetching orders:", err);
        return [];
    });

    interface OrderResponse {
        id: string;
        invoiceId: string;
        image: string;
        productName: string;
        itemName: string;
        amount: number;
        status: string;
        createdAt: Date;
        email: string;
        userName: string;
        mobile: string;
    }

    res.status(200).json(new OkResponse(orders.map((o): OrderResponse => ({
        id: o.id,
        invoiceId: o.invoiceId,
        image: o.item.product.image ?? "",
        productName: o.item.product.name,
        itemName: o.item.name,
        amount: o.amount,
        status: o.status,
        createdAt: o.createdAt,
        email: o.user.email,
        userName: o.user.name,
        mobile: o.user.mobile
    }))))
})

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id)
    const status = validateSchema(OrderStatusSchema, req.body.status);

    try {
        await prisma.order.update({
            where: { id },
            data: {
                status
            }
        })
    } catch (e) {
        throw new DatabaseError()
    }

    res.status(203).json(new AcceptedResponse())
})