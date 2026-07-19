import express from "express"
import { userRouter } from "./users"
import { walletRouter } from "./wallet"
import { productRotuer } from "./product"
import { itemRouter } from "./item"
import { orderRouter } from "./order"
import { paymentRouter } from "./payment"

const router = express.Router()

router.use("/users", userRouter)
router.use("/wallet", walletRouter)
router.use("/products", productRotuer)
router.use("/items", itemRouter)
router.use("/orders", orderRouter)
router.use("/payments", paymentRouter)

export { router }

