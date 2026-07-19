import prisma from "@repo/db";
import { NotFoundError, validateSchema } from "@repo/errorhandler";
import { asyncHandler, OkResponse } from "@repo/responsehandler";
import { ObjectIdSchema } from "@repo/types";
import { NextFunction, Request, Response } from "express";

export const getAllAvailableProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const products = await prisma.product.findMany({
        where: { isDeleted: false }
    })

    res.status(200).json(new OkResponse(products.map((p: any) => ({
        id: p.id,
        name: p.name,
        image: p.image,
        slug: p.slug,
        category: p.category,
        isAvailable: p.isAvailable,
    }))))
})

export const getProductDetails = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const { id } = req.params
    const product = await prisma.product.findFirst({
        where: { isDeleted: false, id },
        include: { productInput: true }
    })
    if (!product) {
        throw new NotFoundError()
    }

    res.status(200).json(new OkResponse({
        id: product.id,
        name: product.name,
        image: product.image,
        slug: product.slug,
        type: product.type,
        category: product.category,
        isAvailable: product.isAvailable,
        isValidation: product.isValidation,
        desc: product.desc,
        input1: product.productInput.params1,
        input2: product.productInput.params2,
        option: product.productInput.option,
    }))
})

export const getItemsForProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const { id } = req.params

    const product = await prisma.product.findUnique({ where: { id } })
    if (!product) {
        throw new NotFoundError()
    }
    const items = await prisma.item.findMany({
        where: {
            productId: product.id,
            isDeleted: false
        }
    })

    res.status(200).json(new OkResponse(items.map((i: any) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        isAvailable: i.isAvailable,
        image: i.image ?? ""
    }))))
})

export const getResellerItemsForProduct = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const { id } = req.params

    const product = await prisma.product.findUnique({ where: { id } })
    if (!product) {
        throw new NotFoundError()
    }
    const items = await prisma.item.findMany({
        where: {
            productId: product.id,
            isDeleted: false
        }
    })

    res.status(200).json(new OkResponse(items.map((i: any) => ({
        id: i.id,
        name: i.name,
        price: i.resPrice,
        isAvailable: i.isAvailable,
        image: i.image ?? ""
    }))))
})

export const getItemsForProductForAdmin = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const { id } = req.params

    const product = await prisma.product.findUnique({ where: { id } })
    if (!product) {
        throw new NotFoundError()
    }
    const items = await prisma.item.findMany({
        where: {
            productId: product.id,
            isDeleted: false
        }
    })
    res.status(200).json(new OkResponse(items.map(((i: any) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        resPrice: i.resPrice,
        isAvailable: i.isAvailable,
        image: i.image,
        costPrice: i.costPrice,
        serviceId: i.serviceId
    })))))
})

export const getItemByItemId = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {

    const itemId = validateSchema(ObjectIdSchema, req.params.itemId)

    const item = await prisma.item.findUnique({
        where: {
            id: itemId,
            isDeleted: false
        },
        include: {
            product: {
                include: {
                    productInput: true
                }
            }
        }
    })

    if (!item) {
        throw new NotFoundError()
    }
    res.status(200).json(new OkResponse({
        itemId: item.id,
        itemName: item.name,
        price: req.user?.role === "reseller" ? item.resPrice : item.price,
        isAvailable: item.isAvailable && item.product.isAvailable,
        isValidation: item.product.isValidation,
        itemImage: item.image,
        productImage: item.product.image,
        productId: item.product.id,
        category: item.product.category,
        productName: item.product.name,
        input1: item.product.productInput.params1,
        input2: item.product.productInput.params2,
        option: item.product.productInput.option,
    }))
})

