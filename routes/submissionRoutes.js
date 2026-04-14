import express from "express"
import { sendSubmissionMail } from "../controllers/submissionController.js"
import { uploadSubmission } from "../config/cloudinary.js"

const router = express.Router()

router.post(
  "/submission",
  uploadSubmission.fields([
    { name: "front" },
    { name: "back" },
    { name: "left" },
    { name: "right" },
  ]),
  sendSubmissionMail
)

export default router