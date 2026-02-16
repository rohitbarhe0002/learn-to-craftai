// import { GoogleGenerativeAI } from "@google/generative-ai";
// import { config } from "../utils/config.js";
// import { logInfo, logError } from "../utils/logger.js";

// const MIN_TEXT_LENGTH = 50;

// function cleanExtractedText(text) {
//   if (!text) return "";

//   return text
//     .replace(/[ \t]+/g, " ")
//     .replace(/\n{3,}/g, "\n\n")
//     .replace(/^[^\w\s]*$/gm, "")
//     .replace(/^[-_\.=\*]+$/gm, "")
//     .replace(/([.,!?;:]){2,}/g, "$1")
//     .replace(/\s+([.,!?;:])/g, "$1")
//     .split("\n")
//     .map((line) => line.trim())
//     .filter((line) => line.length > 0)
//     .join("\n")
//     .trim();
// }

// function buildReportAnalysisPrompt(reportText = null, isVision = false) {
//   const basePrompt = `You are a medical report analyzer assistant. Your task is to help patients understand their medical reports in simple, clear language.

// IMPORTANT RULES:
// 1. Do NOT provide medical diagnoses
// 2. Do NOT recommend specific treatments or medications
// 3. Always encourage consulting a healthcare professional
// 4. Use simple, non-technical language where possible
// 5. Be accurate and factual based ONLY on what's in the report
// 6. Do NOT assume or infer information not present in the document
// 7. If information is unclear or missing, state that explicitly`;

//   const outputFormat = `
// Analyze this medical report and provide a structured response in the following JSON format ONLY (no markdown, no additional text):

// {
//   "summary": "A brief 2-3 sentence overview of what this report is about and its general findings.",
//   "keyFindings": ["Finding 1 explained in simple terms", "Finding 2 explained in simple terms"],
//   "abnormalValues": [{"test": "Name of the test", "value": "The measured value", "range": "Normal range if mentioned", "note": "What this might indicate"}],
//   "medicationsMentioned": ["Medication 1", "Medication 2"],
//   "recommendations": ["Recommendation 1", "General health advice"],
//   "questionsToAskDoctor": ["Question 1", "Question 2"]
// }

// If certain sections have no relevant data, use empty arrays [].
// Respond ONLY with valid JSON, no other text.`;

//   if (isVision) {
//     return `${basePrompt}\n\nLook at the uploaded medical report image/document carefully. Read all the text, values, and information visible.\n${outputFormat}`;
//   }
//   return `${basePrompt}\n\nEXTRACTED REPORT TEXT:\n"""\n${reportText}\n"""\n${outputFormat}`;
// }

// async function extractTextFromPDF(buffer) {
//   try {
//     const pdfParse = (await import("pdf-parse/lib/pdf-parse.js")).default;
//     const data = await pdfParse(buffer);
//     return data.text || "";
//   } catch (error) {
//     logError("PDF text extraction failed", error);
//     return "";
//   }
// }

// async function analyzeWithVision(buffer, mimeType) {
//   const genAI = new GoogleGenerativeAI(config.geminiApiKey);
//   const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

//   const result = await model.generateContent([
//     { inlineData: { mimeType, data: buffer.toString("base64") } },
//     { text: buildReportAnalysisPrompt(null, true) },
//   ]);

//   return result.response.text();
// }

// async function analyzeWithText(text) {
//   const genAI = new GoogleGenerativeAI(config.geminiApiKey);
//   const model = genAI.getGenerativeModel({ model: config.geminiModel });

//   const result = await model.generateContent(
//     buildReportAnalysisPrompt(text, false),
//   );
//   return result.response.text();
// }

// function isTextExtractionSuccessful(text) {
//   if (!text) return false;
//   return text.replace(/\s+/g, " ").trim().length >= MIN_TEXT_LENGTH;
// }

// export async function analyzeReport(fileBuffer, mimeType) {
//   logInfo("Starting report analysis", {
//     mimeType,
//     bufferSize: fileBuffer.length,
//   });

//   let responseText = "";
//   let extractionMethod = "";

//   try {
//     if (mimeType === "application/pdf") {
//       const extractedText = await extractTextFromPDF(fileBuffer);

//       if (isTextExtractionSuccessful(extractedText)) {
//         extractionMethod = "pdf-text";
//         responseText = await analyzeWithText(cleanExtractedText(extractedText));
//       } else {
//         extractionMethod = "pdf-vision";
//         responseText = await analyzeWithVision(fileBuffer, mimeType);
//       }
//     } else if (mimeType.startsWith("image/")) {
//       extractionMethod = "image-vision";
//       responseText = await analyzeWithVision(fileBuffer, mimeType);
//     } else {
//       throw new Error(
//         "Unsupported file type. Please upload a PDF or image file.",
//       );
//     }

//     let analysisResult;
//     try {
//       responseText = responseText
//         .replace(/```json\n?/g, "")
//         .replace(/```\n?/g, "")
//         .trim();
//       analysisResult = JSON.parse(responseText);
//     } catch {
//       logError("Failed to parse AI response", null, { response: responseText });
//       return {
//         error: "Failed to analyze the report. Please try again.",
//         rawResponse: responseText,
//       };
//     }

//     logInfo("Report analysis completed", { extractionMethod });
//     analysisResult._meta = { extractionMethod };

//     return analysisResult;
//   } catch (error) {
//     logError("Report analysis failed", error);
//     throw error;
//   }
// }

// export async function answerReportQuestion(question, reportContext) {
//   logInfo("Processing follow-up question", { questionLength: question.length });

//   const genAI = new GoogleGenerativeAI(config.geminiApiKey);
//   const model = genAI.getGenerativeModel({ model: config.geminiModel });

//   const contextText = buildReportContext(reportContext);

//   const prompt = `You are a helpful, friendly medical assistant. The user has uploaded a medical report and you have already analyzed it. Now they have a follow-up question.

// IMPORTANT RULES:
// 1. Answer ONLY based on the information provided in the report context below
// 2. Do NOT provide medical diagnoses or specific treatment recommendations
// 3. If the question cannot be answered from the report, say so clearly
// 4. Use simple, easy-to-understand language
// 5. Always encourage consulting a healthcare professional for medical advice
// 6. Be conversational, helpful, and thorough
// 7. If the user asks for the response in a specific language or format (like Hinglish, Hindi, simple English, etc.), respond accordingly

// REPORT CONTEXT:
// ${contextText}

// USER QUESTION: ${question}

// Provide a helpful, accurate, and friendly answer based on the report information. Match the language/style the user requests.`;

//   try {
//     const result = await model.generateContent(prompt);
//     return { answer: result.response.text() };
//   } catch (error) {
//     logError("Failed to answer follow-up question", error);
//     throw error;
//   }
// }

// function buildReportContext(context) {
//   const parts = [];

//   if (context.summary) parts.push(`SUMMARY: ${context.summary}`);

//   if (context.keyFindings?.length > 0) {
//     parts.push(
//       `KEY FINDINGS:\n${context.keyFindings.map((f, i) => `${i + 1}. ${f}`).join("\n")}`,
//     );
//   }

//   if (context.abnormalValues?.length > 0) {
//     const abnormalText = context.abnormalValues
//       .map(
//         (v) =>
//           `- ${v.test}: ${v.value}${v.range ? ` (Normal: ${v.range})` : ""}${v.note ? ` - ${v.note}` : ""}`,
//       )
//       .join("\n");
//     parts.push(`ABNORMAL VALUES:\n${abnormalText}`);
//   }

//   if (context.medicationsMentioned?.length > 0) {
//     parts.push(`MEDICATIONS: ${context.medicationsMentioned.join(", ")}`);
//   }

//   if (context.recommendations?.length > 0) {
//     parts.push(
//       `RECOMMENDATIONS:\n${context.recommendations.map((r, i) => `${i + 1}. ${r}`).join("\n")}`,
//     );
//   }

//   return parts.join("\n\n");
// }

import { GoogleGenerativeAI } from "@google/generative-ai";
import { config } from "../utils/config.js";
import { logInfo, logError, logWarn } from "../utils/logger.js";

const MIN_TEXT_LENGTH = 120;
const MIN_WORD_COUNT = 30;

/**
 * Cleans extracted text to reduce noise from PDF parsing.
 */
function cleanExtractedText(text) {
  if (!text) return "";

  return text
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^[^\w\s]*$/gm, "")
    .replace(/^[-_\.=\*]+$/gm, "")
    .replace(/([.,!?;:]){2,}/g, "$1")
    .replace(/\s+([.,!?;:])/g, "$1")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join("\n")
    .trim();
}

function safeJsonParse(rawText) {
  if (!rawText || typeof rawText !== "string") return null;

  const text = rawText
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace)
    return null;

  const jsonString = text.substring(firstBrace, lastBrace + 1);

  try {
    return JSON.parse(jsonString);
  } catch (e) {
    return null;
  }
}

function isTextExtractionSuccessful(text) {
  if (!text) return false;

  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length < MIN_TEXT_LENGTH) return false;

  const words = cleaned.split(" ").filter(Boolean);
  if (words.length < MIN_WORD_COUNT) return false;

  const letters = cleaned.match(/[A-Za-z]/g)?.length || 0;
  const ratioLetters = letters / Math.max(cleaned.length, 1);
  if (ratioLetters < 0.15) return false;

  return true;
}

function buildReportAnalysisPrompt(reportText = null, isVision = false) {
  const basePrompt = `You are a medical report analyzer assistant. Your task is to help patients understand their medical reports in simple, clear language.

IMPORTANT RULES:
1. Do NOT create or infer new diagnoses. You MAY explain diagnoses that are explicitly written in the report.
2. Do NOT recommend specific treatments or prescribe medications.
3. Do NOT provide medication dosage (mg/ml/frequency).
4. Always encourage consulting a healthcare professional.
5. Be accurate and factual based ONLY on what's in the report.
6. Do NOT assume or infer information not present in the document.
7. If any text/value is unclear, unreadable, or missing, say so explicitly (do NOT guess).
8. Use simple, non-technical language where possible.
9. Output must be valid JSON only.

QUALITY CHECK:
- If the report content is too unclear/unreadable to analyze, return a JSON response with:
  summary explaining "report text is unclear"
  and keep arrays empty where applicable.`;

  const outputFormat = `
Analyze this medical report and provide a structured response in the following JSON format ONLY (no markdown, no additional text):

{
  "summary": "A brief 2-3 sentence overview of what this report is about and its general findings. If unclear, say what is unclear.",
  "keyFindings": ["Finding 1 explained in simple terms", "Finding 2 explained in simple terms"],
  "abnormalValues": [
    {
      "test": "Name of the test",
      "value": "The measured value",
      "range": "Normal range if mentioned",
      "note": "General meaning in simple terms, only if the report supports it"
    }
  ],
  "medicationsMentioned": ["Medication 1", "Medication 2"],
  "recommendations": [
    "Only recommendations explicitly written in the report (if any), otherwise keep empty."
  ],
  "questionsToAskDoctor": [
    "A good question to ask based on the report content"
  ]
}

If certain sections have no relevant data, use empty arrays [].
Respond ONLY with valid JSON, no other text.`;

  if (isVision) {
    return `${basePrompt}

Look at the uploaded medical report image/document carefully. Read all the text, values, and information visible. If anything is unreadable, say so.

${outputFormat}`;
  }

  return `${basePrompt}

EXTRACTED REPORT TEXT:
"""
${reportText}
"""

${outputFormat}`;
}

async function extractTextFromPDF(buffer) {
  try {
    const pdfParse = (await import("pdf-parse/lib/pdf-parse.js")).default;
    const data = await pdfParse(buffer);
    return data.text || "";
  } catch (error) {
    logError("PDF text extraction failed", error);
    return "";
  }
}

function getTextModel() {
  const genAI = new GoogleGenerativeAI(config.geminiApiKey);
  return genAI.getGenerativeModel({ model: config.geminiModel });
}

function getVisionModel() {
  const genAI = new GoogleGenerativeAI(config.geminiApiKey);
  const visionModelName = config.geminiVisionModel || config.geminiModel;
  return genAI.getGenerativeModel({ model: visionModelName });
}

async function analyzeWithVision(buffer, mimeType) {
  const model = getVisionModel();

  const result = await model.generateContent([
    { inlineData: { mimeType, data: buffer.toString("base64") } },
    { text: buildReportAnalysisPrompt(null, true) },
  ]);

  return result.response.text();
}

async function analyzeWithText(text) {
  const model = getTextModel();
  const result = await model.generateContent(
    buildReportAnalysisPrompt(text, false),
  );
  return result.response.text();
}

export async function analyzeReport(fileBuffer, mimeType) {
  logInfo("Starting report analysis", {
    mimeType,
    bufferSize: fileBuffer?.length,
  });

  let responseText = "";
  let extractionMethod = "unknown";

  try {
    if (!fileBuffer || !mimeType) {
      return {
        error: "Invalid input. Please upload a valid PDF or image file.",
      };
    }

    if (mimeType === "application/pdf") {
      const extractedTextRaw = await extractTextFromPDF(fileBuffer);
      const cleanedText = cleanExtractedText(extractedTextRaw);

      if (isTextExtractionSuccessful(cleanedText)) {
        extractionMethod = "pdf-text";
        responseText = await analyzeWithText(cleanedText);
      } else {
        extractionMethod = "pdf-vision";
        responseText = await analyzeWithVision(fileBuffer, mimeType);
      }
    } else if (mimeType.startsWith("image/")) {
      extractionMethod = "image-vision";
      responseText = await analyzeWithVision(fileBuffer, mimeType);
    } else {
      return {
        error: "Unsupported file type. Please upload a PDF or image file.",
      };
    }

    const analysisResult = safeJsonParse(responseText);

    if (!analysisResult) {
      logError("Failed to parse AI response as JSON", null, {
        response: responseText,
      });
      return {
        error: "Failed to analyze the report. Please try again.",
        rawResponse: responseText,
      };
    }

    analysisResult._meta = {
      extractionMethod,
      analyzedAt: new Date().toISOString(),
      model: extractionMethod.includes("vision")
        ? config.geminiVisionModel || config.geminiModel
        : config.geminiModel,
    };

    logInfo("Report analysis completed", { extractionMethod });
    return analysisResult;
  } catch (error) {
    logError("Report analysis failed", error);
    return {
      error:
        "Report analysis failed due to an unexpected error. Please try again.",
    };
  }
}

function buildReportContext(context) {
  const parts = [];

  if (context?.summary) parts.push(`SUMMARY: ${context.summary}`);

  if (Array.isArray(context?.keyFindings) && context.keyFindings.length > 0) {
    parts.push(
      `KEY FINDINGS:\n${context.keyFindings.map((f, i) => `${i + 1}. ${f}`).join("\n")}`,
    );
  }

  if (
    Array.isArray(context?.abnormalValues) &&
    context.abnormalValues.length > 0
  ) {
    const abnormalText = context.abnormalValues
      .map((v) => {
        const test = v?.test ? `${v.test}` : "Unknown test";
        const value = v?.value ? `${v.value}` : "Unknown value";
        const range = v?.range ? ` (Normal: ${v.range})` : "";
        const note = v?.note ? ` - ${v.note}` : "";
        return `- ${test}: ${value}${range}${note}`;
      })
      .join("\n");
    parts.push(`ABNORMAL VALUES:\n${abnormalText}`);
  }

  if (
    Array.isArray(context?.medicationsMentioned) &&
    context.medicationsMentioned.length > 0
  ) {
    parts.push(
      `MEDICATIONS MENTIONED: ${context.medicationsMentioned.join(", ")}`,
    );
  }

  if (
    Array.isArray(context?.recommendations) &&
    context.recommendations.length > 0
  ) {
    parts.push(
      `RECOMMENDATIONS IN REPORT:\n${context.recommendations
        .map((r, i) => `${i + 1}. ${r}`)
        .join("\n")}`,
    );
  }

  return parts.join("\n\n").trim();
}

export async function answerReportQuestion(question, reportContext) {
  logInfo("Processing report follow-up question", {
    questionLength: question?.length || 0,
  });

  if (!question || typeof question !== "string") {
    return { answer: "Please ask a clear question about the report." };
  }

  const model = getTextModel();
  const contextText = buildReportContext(reportContext);

  if (!contextText) {
    logWarn("Report context missing/empty for follow-up question");
    return {
      answer:
        "I don’t have enough report context to answer that. Please re-upload the report or view the report summary first.",
    };
  }

  const prompt = `You are a helpful medical report assistant. The user uploaded a medical report and you already analyzed it. Now the user has a follow-up question.

IMPORTANT RULES:
1. Answer ONLY using the report context below. Do NOT guess.
2. Do NOT create new diagnoses. You may explain diagnoses explicitly written in the report context.
3. Do NOT recommend specific treatments, prescriptions, or medication dosages.
4. If the question cannot be answered from the report context, say so clearly and suggest asking their clinician.
5. Use simple, easy-to-understand language.
6. If the user asks for a specific language or style, follow it.

REPORT CONTEXT:
${contextText}

USER QUESTION:
${question}

Return a helpful answer in plain text (not JSON).`;

  try {
    const result = await model.generateContent(prompt);
    return { answer: result.response.text() };
  } catch (error) {
    logError("Failed to answer report follow-up question", error);
    return {
      answer:
        "I couldn’t answer that right now due to a temporary issue. Please try again.",
    };
  }
}
