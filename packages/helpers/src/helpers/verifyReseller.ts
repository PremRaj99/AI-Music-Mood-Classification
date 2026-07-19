import { asyncHandler } from '@repo/responsehandler';
import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '@repo/errorhandler';
export const ResellerOnly = asyncHandler((
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (!req.user) {
        throw new ForbiddenError()
    }
    if (req.user.role !== "admin" && req.user.role !== "reseller") {
        throw new ForbiddenError()
    }
    next()
})
