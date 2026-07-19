import { Router } from "express";
import { manuallyUpdateWallet } from "../../controllers/wallet.controller";

export const walletRouter = Router()

walletRouter.post("/adjust", manuallyUpdateWallet)