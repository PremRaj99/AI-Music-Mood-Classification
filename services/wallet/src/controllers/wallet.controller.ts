import prisma from "@repo/db";
import { NotFoundError, validateSchema, ValidationError } from "@repo/errorhandler";
import { getUserData } from "@repo/helper";
import { asyncHandler, OkResponse } from "@repo/responsehandler";
import { InitializePaymentSchema, InvoiceIdSchema, ObjectIdSchema } from "@repo/types";
import { NextFunction, Request, Response } from "express";

export const balance = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const user = await getUserData(req)

    if (!user) {
        throw new NotFoundError("User not found")
    }

    // Aggregate wallet balance: sum deposits, refunds, admin-adjust; subtract purchases
    const transactions = await prisma.walletTransaction.findMany({
        where: { userId: user.id },
        select: { amount: true, type: true }
    });

    const walletBalance = transactions.reduce((acc: number, tx: { amount: number | string, type: string }) => {
        if (["deposit", "refund", "admin_adjustment"].includes(tx.type)) {
            return acc + Number(tx.amount);
        } else if (tx.type === "purchase") {
            return acc - Number(tx.amount);
        }
        return acc;
    }, 0);

    res.status(200).json(new OkResponse({ wallet: walletBalance }))
})

export const walletTransactions = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const user = await getUserData(req)

    const transactions = await prisma.walletTransaction.findMany({
        where: {
            userId: user.id
        }
    })

    res.status(200).json(new OkResponse(transactions.map((t: any) => ({
        id: t.id,
        type: t.type,
        amount: t.amount,
        createdAt: t.createdAt
    }))))
})

export const walletTransactionById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const user = await getUserData(req)
    const invoiceId = validateSchema(InvoiceIdSchema, req.params.invoiceId);

    const payment = await prisma.payment.findUnique({ where: { id: invoiceId } });

    if (!payment) {
        throw new NotFoundError()
    }

    const transaction = await prisma.walletTransaction.findFirst({
        where: {
            userId: user.id,
            id: (JSON.parse(payment.note)).walletTransactionId
        }
    })

    if (!transaction) {
        throw new NotFoundError()
    }

    res.status(200).json(new OkResponse({
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount,
        createdAt: transaction.createdAt
    }))
})

export const purchaseFromWallet = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const user = await getUserData(req)

    const parseData = validateSchema(InitializePaymentSchema, req.body)
    let payment;
    try {
        await prisma.walletTransaction.create({
            data: {
                userId: user.id,
                amount: Number(parseData.amount),
                type: "purchase",
            }
        })

        const note = JSON.stringify({
            itemId: parseData.itemId,
            playerId: parseData.playerId,
            serverId: parseData.serverId,
            token: req.cookies?.["access_token"] || req.headers.authorization
        })

        payment = await prisma.payment.create({
            data: {
                gateway: "Wallet",
                amount: Number(parseData.amount),
                status: "success",
                userId: user.id,
                note: note
            }
        })

    } catch (error) {
        throw new ValidationError()
    }
    res.status(200).json(new OkResponse({ invoiceId: payment.id }))
})

export const addMoneyToWallet = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const user = await getUserData(req)

    const invoiceId = validateSchema(ObjectIdSchema, req.body.invoiceId)

    const payment = await prisma.payment.findUnique({
        where: {
            id: invoiceId
        }
    })

    if (!payment) {
        throw new NotFoundError()
    }

    try {
        const walletTransaction = await prisma.walletTransaction.create({
            data: {
                userId: user.id,
                amount: Number(payment.amount),
                type: "deposit",
            }
        })

        const note = JSON.stringify({
            walletTransactionId: walletTransaction.id,
            token: req.cookies?.["access_token"] || req.headers.authorization
        })

        await prisma.payment.update({
            where: {
                id: invoiceId
            },
            data: {
                note
            }
        })

    } catch (error) {
        throw new ValidationError()
    }
    res.status(201).json(new OkResponse())
})

export const refundMoney = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const user = await getUserData(req)

    const invoiceId = validateSchema(ObjectIdSchema, req.body.invoiceId)

    const payment = await prisma.payment.findUnique({
        where: {
            id: invoiceId,
            status: "success"
        }
    })

    if (!payment) {
        throw new NotFoundError()
    }
    try {
        await prisma.walletTransaction.create({
            data: {
                userId: user.id,
                amount: Number(payment.amount),
                type: "refund",
            }
        })

        await prisma.payment.create({
            data: {
                gateway: "BusanGateway",
                amount: Number(payment.amount),
                status: "refunded",
                userId: user.id,
                note: "",
                orderId: payment.orderId
            }
        })

    } catch (error) {
        throw new ValidationError()
    }
    res.status(201).json(new OkResponse())
})