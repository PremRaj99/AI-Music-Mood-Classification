import prisma from "@repo/db";
import { DatabaseError, validateSchema, ValidationError } from "@repo/errorhandler";
import { generateSlug } from "@repo/helper";
import { AcceptedResponse, asyncHandler } from "@repo/responsehandler";
import { AddItemToProductSchema, CreateProductSchema, ObjectIdSchema, UpdateProductSchema } from "@repo/types";
import { NextFunction, Request, Response } from "express";

export const createProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const parseData = validateSchema(CreateProductSchema, req.body)

    const productInput = await prisma.productInput.create({
        data: {
            params1: parseData.params1,
            params2: parseData.params2,
            option: parseData.option
        }
    })
    try {
        await prisma.product.create({
            data: {
                name: parseData.name,
                slug: generateSlug(parseData.name),
                type: parseData.type,
                category: parseData.category,
                desc: parseData.desc,
                image: parseData.image,
                isAvailable: parseData.isAvailable,
                isValidation: parseData.isValidation,
                productInputId: productInput.id
            }
        })
    } catch (e) {
        throw new DatabaseError()
    }

    res.status(203).json(new AcceptedResponse())
})

export const updateProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id)
    const parseData = validateSchema(UpdateProductSchema, req.body)

    try {
        await prisma.product.update({
            where: { id: id },
            data: {
                name: parseData.name,
                slug: parseData.name && generateSlug(parseData.name),
                type: parseData.type,
                category: parseData.category,
                desc: parseData.desc,
                image: parseData.image,
                isAvailable: parseData.isAvailable,
                isValidation: parseData.isValidation,
                productInput: {
                    update: {
                        data: {
                            params1: parseData.params1,
                            params2: parseData.params2,
                            option: parseData.option
                        }
                    }
                }
            }
        })
    } catch (error) {
        throw new ValidationError()
    }

    res.status(203).json(new AcceptedResponse())
})

export const deleteProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id)

    try {
        await prisma.product.update({
            where: { id: id },
            data: {
                isDeleted: true
            }
        })
    } catch (error) {
        throw new ValidationError()
    }

    res.status(203).json(new AcceptedResponse())
})

export const addItemToProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id)
    const parseData = validateSchema(AddItemToProductSchema, req.body)

    try {
        await prisma.item.createMany({
            data: parseData.map((i: any) => ({
                name: i.name,
                serviceId: i.serviceId,
                costPrice: i.costPrice,
                price: i.price,
                resPrice: i.resPrice,
                isAvailable: i.isAvailable,
                productId: id,
                image: i.image
            })),
        });
    } catch (error) {
        throw new ValidationError()
    }

    res.status(203).json(new AcceptedResponse())
})

export const removeItemToProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id);
    const itemId = validateSchema(ObjectIdSchema, req.params.itemId);

    try {
        await prisma.item.update({
            where: {
                id: itemId,
                productId: id
            },
            data: {
                isDeleted: true
            }
        });
    } catch (error) {
        throw new ValidationError()
    }

    res.status(203).json(new AcceptedResponse())
})