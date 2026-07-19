import prisma from "@repo/db";
import { NotFoundError, validateSchema, ValidationError } from "@repo/errorhandler";
import { asyncHandler, OkResponse } from "@repo/responsehandler";
import { AmountSchema, ObjectIdSchema } from "@repo/types";
import { NextFunction, Request, Response } from 'express';

export const manuallyUpdateWallet = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const amount = validateSchema(AmountSchema, req.body.amount);
    const userId = validateSchema(ObjectIdSchema, req.body.userId);

    const user = await prisma.user.findUnique({
        where: { id: userId }
    })

    if (!user) {
        throw new NotFoundError()
    }

    try {
        await prisma.walletTransaction.create({
            data: {
                userId: user.id,
                amount: Number(amount),
                type: "admin_adjustment",
            }
        })

    } catch (error) {
        throw new ValidationError()
    }
    res.status(201).json(new OkResponse())
})