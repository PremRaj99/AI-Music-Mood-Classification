import prisma from "@repo/db";
import { NotFoundError, ValidationError } from "@repo/errorhandler";
import { asyncHandler, OkResponse } from "@repo/responsehandler";
import { NextFunction, Request, Response } from "express";
import uploadOnS3 from "../services/fileUpload";

// Extend Express Request type to include 'file' property
interface MulterRequest extends Request {
    file?: Express.Multer.File;
}
export const uploadFile = asyncHandler(async (req: MulterRequest, res: Response, next: NextFunction) => {

    const imageFile = req.file;

    if (!imageFile) {
        throw new ValidationError("Name and image file are required.");
    }

    const uploadedImageUrl = await uploadOnS3(imageFile);

    if (!uploadedImageUrl) {
        throw new NotFoundError()
    }
    // Save to database
    await prisma.file.create({
        data: {
            imageUrl: uploadedImageUrl,
        },
    });

    res.status(200).json(new OkResponse())
});

export const getFiles = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const files = await prisma.file.findMany();

    res.status(200).json(new OkResponse(files));
})