import { Router } from "express";
import { addItemToProduct, createProduct, deleteProduct, removeItemToProduct, updateProduct } from "../../controllers/product.controller";

export const productRotuer = Router()

productRotuer.post("/", createProduct)
productRotuer.put("/:id", updateProduct)
productRotuer.delete("/:id", deleteProduct)
productRotuer.post("/:id/items", addItemToProduct)
productRotuer.delete("/:id/items/:itemId", removeItemToProduct)