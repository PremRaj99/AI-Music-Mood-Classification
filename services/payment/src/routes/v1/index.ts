import { verifyJWT } from "@repo/helper"
import express from "express"
import { gatewayWebhook, getPaymentDetails, initiatePayment, initiateRecharge } from "../../controllers/payment.controller"

const router = express.Router()

router.post("/initate", verifyJWT, initiatePayment)
router.post("/initate/recharge", verifyJWT, initiateRecharge)
router.post("/webhook", gatewayWebhook)
router.get("/:id", verifyJWT, getPaymentDetails)

export { router }