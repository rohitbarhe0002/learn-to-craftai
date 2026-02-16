import express from "express";
import multer from "multer";
import { handleAnalyzeReport, handleAskQuestion } from "../controllers/report.controller.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.post('/analyze', upload.single('report'), handleAnalyzeReport);
router.post('/ask', handleAskQuestion);

export default router;
