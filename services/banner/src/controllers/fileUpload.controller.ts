import prisma from "@repo/db";
import { NotFoundError, validateSchema, ValidationError } from "@repo/errorhandler";
import { AcceptedResponse, asyncHandler, OkResponse } from "@repo/responsehandler";
import { NextFunction, Request, Response } from "express";
import uploadOnS3 from "../services/fileUpload";
import { ObjectIdSchema } from "@repo/types";

// Extend Express Request type to include 'file' property
interface MulterRequest extends Request {
    file?: Express.Multer.File;
}
export const uploadBanner = asyncHandler(async (req: MulterRequest, res: Response, next: NextFunction) => {

    const imageFile = req.file;
    const { indexed } = req.body;

    if (!imageFile) {
        throw new ValidationError("Name and image file are required.");
    }

    const isIndexExist = await prisma.banner.findFirst({
        where: {
            indexed: Number(indexed),
        },
    });

    if (isIndexExist) {
        throw new ValidationError(`Banner with index ${indexed} already exists.`);
    }

    const uploadedImageUrl = await uploadOnS3(imageFile);

    if (!uploadedImageUrl) {
        throw new NotFoundError()
    }

    // Save to database
    await prisma.banner.create({
        data: {
            imageUrl: uploadedImageUrl,
            indexed: Number(indexed),
        },
    });


    res.status(200).json(new OkResponse())
});

export const editIndexBanner = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id, indexed } = req.body;

    if (!id || !indexed) {
        throw new ValidationError("ID and index are required.");
    }

    const banner = await prisma.banner.findUnique({
        where: {
            id: id,
        },
    });

    if (!banner) {
        throw new NotFoundError("Banner not found.");
    }

    const isIndexExist = await prisma.banner.findFirst({
        where: {
            indexed: Number(indexed),
        },
    });

    if (isIndexExist) {
        throw new ValidationError(`Banner with index ${indexed} already exists.`);
    }

    await prisma.banner.update({
        where: {
            id: id,
        },
        data: {
            indexed: Number(indexed),
        },
    });

    res.status(200).json(new OkResponse());
});

export const getBanners = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const files = await prisma.banner.findMany({
        orderBy: { indexed: 'asc' },
    });

    res.status(200).json(new OkResponse(files));
})

export const deleteBanner = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const id = validateSchema(ObjectIdSchema, req.params.id);

    await prisma.banner.delete({
        where: {
            id: id,
        },
    });

    res.status(202).json(new AcceptedResponse());
})