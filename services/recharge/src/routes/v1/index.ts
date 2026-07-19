import { AdminOnly, verifyJWT } from "@repo/helper"
import express from "express"
import { markManuallyRecharge, triggerApiRecharge } from "../../controllers/recharge.controller"

const router = express.Router()

router.post("/:orderId/api", triggerApiRecharge)
router.put("/:orderId/manual", verifyJWT, AdminOnly, markManuallyRecharge)

export { router }

