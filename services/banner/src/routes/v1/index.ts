import express from "express";
import multer from "multer";
import { deleteBanner, editIndexBanner, getBanners, uploadBanner } from "../../controllers/fileUpload.controller";
import { AdminOnly, verifyJWT } from "@repo/helper";

const router = express.Router()

const upload = multer({ storage: multer.memoryStorage() });

router.post("/", verifyJWT, AdminOnly, upload.single("file"), uploadBanner)
router.put("/", verifyJWT, AdminOnly, editIndexBanner)
router.get("/", getBanners)
router.delete("/:id", verifyJWT, AdminOnly, deleteBanner)

export { router };

