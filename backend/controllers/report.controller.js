import { analyzeReport, answerReportQuestion } from "../services/reportAnalysis.service.js";
import { logInfo } from "../utils/logger.js";
import { routeHandler, AppError, HttpStatus } from "../utils/errorHandler.js";
import { validateReportFile, validateReportQuestion } from "../utils/validators.js";
import { sanitizeString } from "../utils/sanitize.js";

export const handleAnalyzeReport = routeHandler(async (req, res) => {
  const validation = validateReportFile(req.file);
  if (!validation.valid) {
    throw new AppError(validation.error, HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR');
  }

  logInfo('Processing report analysis', { 
    filename: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size 
  });

  const result = await analyzeReport(req.file.buffer, req.file.mimetype);

  if (result.error) {
    throw new AppError(result.error, HttpStatus.UNPROCESSABLE, 'ANALYSIS_ERROR');
  }

  res.json({ success: true, data: result });
});

export const handleAskQuestion = routeHandler(async (req, res) => {
  const validation = validateReportQuestion(req.body);
  if (!validation.valid) {
    throw new AppError(validation.error, HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR');
  }

  const question = sanitizeString(req.body.question.trim(), 2000);

  logInfo('Processing follow-up question', {
    questionLength: question.length,
    hasContext: !!req.body.reportContext.summary
  });

  const result = await answerReportQuestion(question, req.body.reportContext);

  res.json({ success: true, data: result });
});
