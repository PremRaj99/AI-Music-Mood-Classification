import prisma from "@repo/db";
import { asyncHandler, OkResponse } from "@repo/responsehandler"
import { NextFunction, Request, Response } from 'express';

export const getAllPayments = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const payments = await prisma.payment.findMany({

        include: {
            user: true,
        }
    }).catch((err) => {
        console.error("Error fetching payments:", err);
        return [];
    });

    res.status(200).json(new OkResponse(
        payments.map((p: any) => ({
            id: p.id,
            amount: p.amount,
            gateway: p.gateway,
            status: p.status,
            createdAt: p.createdAt,
            rawResponse: p.rawResponse,
            name: p.user?.name,
            email: p.user?.email,
            mobile: p.user?.mobile
        }))
    ));
})