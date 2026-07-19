import prisma from "@repo/db";
import { validateSchema, ValidationError, DatabaseError } from "@repo/errorhandler";
import { getUserData } from "@repo/helper";
import { AcceptedResponse, asyncHandler, OkResponse } from "@repo/responsehandler";
import { InitializePaymentSchema, InitializeRechargeSchema, LoginSchema, ObjectIdSchema } from "@repo/types";
import { NextFunction, Request, Response } from "express";
import busanGatewayAPI from "../utils/BusanGatewayAPI";

export const initiatePayment = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const parseData = validateSchema(InitializePaymentSchema, req.body);
    const user = await getUserData(req)

    let payment;
    const note = JSON.stringify({
        itemId: parseData.itemId,
        playerId: parseData.playerId,
        serverId: parseData.serverId,
        token: req.cookies?.["access_token"] || req.headers.authorization
    })
    try {
        payment = await prisma.payment.create({
            data: {
                amount: parseData.amount,
                gateway: "BusanGateway",
                userId: user.id,
                note: note
            }
        })
    } catch (error) {
        throw new ValidationError()
    }

    const initializeResponse = await busanGatewayAPI.initate(payment.id, String(payment.amount), user.mobile, "", "order")
    res.status(200).json(new OkResponse(initializeResponse.data))
})

export const initiateRecharge = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const parseData = validateSchema(InitializeRechargeSchema, req.body);
    const user = await getUserData(req)

    let payment;
    const note = JSON.stringify({
        token: req.cookies?.["access_token"] || req.headers.authorization
    })
    try {
        payment = await prisma.payment.create({
            data: {
                amount: parseData.amount,
                gateway: "BusanGateway",
                userId: user.id,
                note: note
            }
        })
    } catch (error) {
        throw new ValidationError()
    }

    const initializeResponse = await busanGatewayAPI.initate(payment.id, String(payment.amount), user.mobile, "", "recharge")
    res.status(200).json(new OkResponse(initializeResponse.data))
})

export const gatewayWebhook = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const invoiceId = validateSchema(ObjectIdSchema, req.query.invoiceId);

    const payment = await prisma.payment.findUnique({
        where: { id: invoiceId, status: "pending" }
    })

    if (!payment) {
        throw new ValidationError("Payment not exist or already completed")
    }
    const webhookResponse = await busanGatewayAPI.webhook(invoiceId)

    await prisma.payment.update({
        where: { id: payment.id },
        data: {
            rawResponse: JSON.stringify(webhookResponse),
            status: webhookResponse.success ? "success" : "failed",
            transactionId: webhookResponse.data.utr
        }
    })
    
    if (!webhookResponse.success) {
        throw new DatabaseError()
    }
    if (webhookResponse.data.amount !== payment.amount) {
        throw new ValidationError("Amount not matched")
    }

    // data.data.amount, data.data.utr
    res.status(200).json(new OkResponse(JSON.parse(payment.note)))
})

export const getPaymentDetails = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const id = validateSchema(ObjectIdSchema, req.params.id);

    const user = await getUserData(req)
    const payment = await prisma.payment.findUnique({
        where: { id, userId: user.id }
    })

    if (!payment) {
        throw new ValidationError("Payment not exist")
    }

    res.status(200).json(new OkResponse({
        amount: payment.amount,
        gateway: payment.gateway,
        status: payment.status,
        UTR: payment.transactionId,
        createdAt: payment.createdAt
    }))
})