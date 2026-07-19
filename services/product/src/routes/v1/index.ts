import express from "express"
import { getAllAvailableProduct, getItemByItemId, getItemsForProduct, getItemsForProductForAdmin, getProductDetails, getResellerItemsForProduct } from "../../controllers/product.controller"
import { AdminOnly, verifyJWT } from "@repo/helper"

const router = express.Router()

router.get("/", getAllAvailableProduct)
router.get("/:id", getProductDetails)
router.get("/item/:itemId", verifyJWT, getItemByItemId)
router.get("/:id/items", getItemsForProduct)
router.get("/:id/items/reseller", getResellerItemsForProduct)
router.get("/:id/items/admin", verifyJWT, AdminOnly, getItemsForProductForAdmin)

export { router }

