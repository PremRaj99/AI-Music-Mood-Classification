import prisma from "@repo/db";
import { NotFoundError, validateSchema } from "@repo/errorhandler";
import { AcceptedResponse, asyncHandler, OkResponse } from "@repo/responsehandler";
import { ObjectIdSchema, OrderStatusSchema, RawResponseSchema } from "@repo/types";
import { NextFunction, Request, Response } from "express";

export const triggerApiRecharge = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const id = validateSchema(ObjectIdSchema, req.params.orderId)
    const rawResponse = validateSchema(RawResponseSchema, req.body)

    const order = await prisma.order.findUnique({ where: { id } })

    if (!order) {
        throw new NotFoundError()
    }
    await prisma.order.update({
        where: { id },
        data: { status: rawResponse.status, rawResponse: JSON.stringify(rawResponse) }
    })

    res.status(203).json(new AcceptedResponse())
})

export const markManuallyRecharge = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const id = validateSchema(ObjectIdSchema, req.params.orderId)
    const status = validateSchema(OrderStatusSchema, req.body.status)

    const order = await prisma.order.findUnique({ where: { id } })

    if (!order) {
        throw new NotFoundError()
    }
    await prisma.order.update({
        where: { id },
        data: { status: status }
    })

    res.status(203).json(new AcceptedResponse())
})

