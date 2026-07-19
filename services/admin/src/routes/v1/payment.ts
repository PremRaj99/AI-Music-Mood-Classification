import { Router } from "express";
import { getAllPayments } from "../../controllers/payment.controller";

export const paymentRouter = Router()

paymentRouter.get('/', getAllPayments);