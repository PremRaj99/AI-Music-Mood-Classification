import express from "express"
import { addMoneyToWallet, balance, purchaseFromWallet, refundMoney, walletTransactionById, walletTransactions } from "../../controllers/wallet.controller"
import { verifyJWT } from "@repo/helper"

const router = express.Router()
router.use(verifyJWT)
router.get("/balance", balance)
router.get("/transactions", walletTransactions)
router.get("/transactions/:invoiceId", walletTransactionById)
router.post("/purchase", purchaseFromWallet)
router.post("/deposit", addMoneyToWallet)
router.post("/refund", refundMoney)

export { router }

