import prisma from "@repo/db";
import { DatabaseError, validateSchema } from "@repo/errorhandler";
import { AcceptedResponse, asyncHandler } from "@repo/responsehandler";
import { ObjectIdSchema, UpdateItemSchema } from "@repo/types";
import { NextFunction, Request, Response } from "express";

export const updateItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const parseData = validateSchema(UpdateItemSchema, req.body)
    const id = validateSchema(ObjectIdSchema, req.params.id)

    try {
        await prisma.item.update({
            where: { id },
            data: {
                name: parseData.name,
                serviceId: parseData.serviceId,
                costPrice: parseData.costPrice,
                resPrice: parseData.resPrice,
                price: parseData.price,
                isAvailable: parseData.isAvailable,
                image: parseData.image
            }
        })
    } catch (e) {
        throw new DatabaseError()
    }

    res.status(203).json(new AcceptedResponse())
})

export const deleteItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id)

    try {
        await prisma.item.update({
            where: { id },
            data: {
                isDeleted: true
            }
        })
    } catch (e) {
        throw new DatabaseError()
    }

    res.status(203).json(new AcceptedResponse())
})