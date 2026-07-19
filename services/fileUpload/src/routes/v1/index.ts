import express from "express"
import { getFiles, uploadFile } from "../../controllers/fileUpload.controller"
import multer from "multer"

const router = express.Router()

const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("file"), uploadFile)
router.get("/", getFiles)

export { router }

