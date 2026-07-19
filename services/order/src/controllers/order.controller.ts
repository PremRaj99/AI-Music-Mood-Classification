import prisma from "@repo/db";
import { DatabaseError, NotFoundError, validateSchema, ValidationError } from "@repo/errorhandler";
import { getUserData } from "@repo/helper";
import { AcceptedResponse, asyncHandler, OkResponse } from "@repo/responsehandler";
import { CreateOrderSchema, ObjectIdSchema } from "@repo/types";
import { NextFunction, Request, Response } from "express";
import busanAPI from "../utils/busanAPI";
import { generateInvoiceId } from '@repo/helper';
import { VerifyGameIdSchema } from '@repo/types';
import { checkRoleUsingSmileOne } from "../utils/validateML";

export const getItem = async (itemId: string) => {
    const item = await prisma.item.findUnique({
        where: { id: itemId, isDeleted: false, isAvailable: true },
        include: { product: true }
    })
    if (!item) {
        throw new NotFoundError()
    }
    if (!item.product.isAvailable || item.product.isDeleted) {
        throw new NotFoundError()
    }

    return item
}

export const createOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const parseData = validateSchema(CreateOrderSchema, req.body);
    const item = await getItem(parseData.itemId)
    const user = await getUserData(req);

    const order = await prisma.order.create({
        data: {
            amount: req.user?.role === "reseller" ? item.resPrice : item.price,
            playerId: parseData.playerId,
            serverId: parseData.serverId,
            invoiceId: generateInvoiceId(),
            rechargeType: item.product.type,
            status: "pending",
            itemId: item.id,
            userId: user.id,
        }
    })

    try {
        await prisma.payment.update({
            where: { id: parseData.invoiceId },
            data: { orderId: order.id }
        })
    } catch (error) {
        throw new NotFoundError()
    }

    let orderResponse;

    if (!item.serviceId || item.product.type === "manual") {
        orderResponse = {
            statusCode: 200,
            data: {
                orderId: "manual",
                status: "processing",
            },
            success: true
        }
    }

    else orderResponse = await busanAPI.order(parseData.playerId, parseData.serverId, item.serviceId)

    await prisma.order.update({
        where: { id: order.id },
        data: {
            status: orderResponse.data.status as "pending" | "processing" | "completed" | "cancelled" | "failed" | "refunded",
            // status: "pending",
            rawResponse: JSON.stringify(orderResponse),
        }
    })

    if (!orderResponse.success) {
        throw new DatabaseError(
            'error' in orderResponse.data
                ? JSON.stringify((orderResponse.data as { error: any }).error)
                : orderResponse.data.status
        )
    }

    res.status(200).json(new OkResponse())
})

export const getMyOrders = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const orders = await prisma.order.findMany({
        where: {
            userId: req.user?.id
        },
        include: {
            item: {
                include: {
                    product: true
                }
            },
        }
    })

    res.status(200).json(new OkResponse(orders.map((o: any) => ({
        id: o.id,
        invoiceId: o.invoiceId,
        image: o.item.product.image,
        productName: o.item.product.name,
        itemName: o.item.name,
        amount: o.amount,
        status: o.status,
        createdAt: o.createdAt
    }))))
})

export const getOrderDetailsByInvoiceId = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const invoiceId = validateSchema(ObjectIdSchema, req.params.invoiceId);

    const payment = await prisma.payment.findUnique({
        where: { id: invoiceId }
    })
    if (!payment || !payment.orderId) {
        throw new NotFoundError()
    }
    const order = await prisma.order.findUnique({
        where: {
            userId: req.user?.id,
            id: payment.orderId
        },
        include: {
            item: {
                include: {
                    product: true
                }
            },
            payments: true
        }
    })

    if (!order) {
        throw new NotFoundError()
    }

    res.status(200).json(new OkResponse({
        id: order.id,
        invoiceId: order.invoiceId,
        playerId: order.playerId,
        serverId: order.serverId,
        status: order.status,
        amount: order.amount,
        createdAt: order.createdAt,
        product: {
            name: order.item.product.name,
            category: order.item.product.category,
            image: order.item.product.image
        },
        item: {
            name: order.item.name,
            image: order.item.image,
        },
        payments: order.payments.map((p: any) => ({
            amount: p.amount,
            gateway: p.gateway,
            status: p.status,
        }))
    }))
})

export const getOrderDetails = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const id = validateSchema(ObjectIdSchema, req.params.id);

    const order = await prisma.order.findUnique({
        where: {
            id
        },
        include: {
            item: {
                include: {
                    product: true
                }
            },
            payments: true
        }
    })

    if (!order) {
        throw new NotFoundError()
    }

    res.status(200).json(new OkResponse({
        invoiceId: order.invoiceId,
        playerId: order.playerId,
        serverId: order.serverId,
        status: order.status,
        amount: order.amount,
        createdAt: order.createdAt,
        product: {
            name: order.item.product.name,
            category: order.item.product.category,
            image: order.item.product.image
        },
        item: {
            name: order.item.name,
            image: order.item.image,
        },
        payments: order.payments.map((p: any) => ({
            id: p.id,
            amount: p.amount,
            gateway: p.gateway,
            status: p.status,
        }))
    }))
})

export const verifyGameId = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const parseData = validateSchema(VerifyGameIdSchema, req.body);

    const product = await prisma.product.findUnique({
        where: {
            isAvailable: true,
            id: parseData.gameId,
            isValidation: true
        },
    })

    if (!product) {
        throw new NotFoundError()
    }

    const verify = await checkRoleUsingSmileOne(parseData.playerId, parseData.serverId)

    if (verify.username) {
        res.status(200).json(new OkResponse({
            username: verify.username,
        }))
    }

    throw new NotFoundError(verify.message);
})