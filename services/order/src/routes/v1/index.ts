import express from "express"
import { createOrder, getMyOrders, getOrderDetails, getOrderDetailsByInvoiceId, verifyGameId } from "../../controllers/order.controller"
import { verifyJWT } from "@repo/helper"

const router = express.Router()

router.use(verifyJWT)
router.post("/", createOrder)
router.get("/", getMyOrders)
router.get("/invoice/:invoiceId", getOrderDetailsByInvoiceId)
router.get("/:id", getOrderDetails)
router.post("/verify", verifyGameId)

export { router }

