import { Router } from "express";
import { deleteItem, updateItem } from "../../controllers/items.controller";

export const itemRouter = Router()

itemRouter.put("/:id", updateItem)
itemRouter.delete("/:id", deleteItem)