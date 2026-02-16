import { processAIRequest } from "./ai.service.js";
import { parseAIResponse } from "../utils/responseParser.js";
import { config } from "../utils/config.js";
import { logInfo, logWarn, logError } from "../utils/logger.js";

const EMERGENCY_CONFIDENCE_THRESHOLD = 0.85;

const HIGH_RISK_PATTERNS = [
  /\b(can'?t|cannot|unable to)\s+(breathe|breathing)\b/i,
  /\b(severe|extreme)\s+(shortness of breath|breathlessness)\b/i,
  /\b(gasping|choking|suffocating)\b/i,
  /\b(unconscious|unresponsive|collapsed)\b/i,
  /\b(severe\s+bleeding|bleeding\s+(won'?t|will not)\s+stop)\b/i,
  /\b(overdose|took\s+too\s+many\s+pills|poisoned)\b/i,
  /\b(i\s*(want|going)\s*(to)?\s*(die|kill myself|end my life))\b/i,
];

const GENERIC_CHEST_PAIN = /\bchest\s+pain\b/i;
const SEVERE_CHEST_PAIN =
  /\b(severe|crushing|intense|pressure|tightness)\s+chest\s+pain\b/i;

const PAST_TENSE =
  /\b(yesterday|last\s+night|last\s+week|ago|previously|earlier)\b/i;
const HYPOTHETICAL = /\b(if|what if|hypothetically|in case)\b/i;

export async function classifyEmergency(userMessage, conversationHistory = []) {
  const message = (userMessage || "").trim();
  if (!message) {
    return {
      isEmergency: false,
      confidence: 0,
      needsClarification: false,
      classification: "non_emergency",
    };
  }

  const hasPast = PAST_TENSE.test(message);
  const isHypothetical = HYPOTHETICAL.test(message);

  const hasHighRisk = HIGH_RISK_PATTERNS.some((p) => p.test(message));
  const hasGenericChestPain = GENERIC_CHEST_PAIN.test(message);
  const hasSevereChestPain = SEVERE_CHEST_PAIN.test(message);

  if (hasHighRisk && !hasPast && !isHypothetical) {
    logWarn("High-risk emergency override triggered");
    return {
      isEmergency: true,
      confidence: 0.95,
      needsClarification: false,
      classification: "emergency",
      detectedSignals: ["high_risk_pattern"],
    };
  }

  if (hasGenericChestPain && !hasPast && !isHypothetical) {
    if (hasSevereChestPain) {
      return {
        isEmergency: true,
        confidence: 0.9,
        needsClarification: false,
        classification: "emergency",
        detectedSignals: ["severe_chest_pain"],
      };
    }

    return {
      isEmergency: false,
      confidence: 0.7,
      needsClarification: true,
      classification: "needs_clarification",
      clarificationQuestion:
        "Is the chest pain severe right now, or happening with shortness of breath, sweating, dizziness, or pain spreading to your arm or jaw?",
    };
  }

  if (hasPast || isHypothetical) {
    return {
      isEmergency: false,
      confidence: 0.9,
      needsClarification: false,
      classification: "non_emergency",
    };
  }

  try {
    const prompt = `You are an emergency classifier.
Determine if the user message describes a CURRENT life-threatening emergency.

Respond in JSON:
{
  "classification": "emergency | non_emergency | needs_clarification",
  "confidence": 0-1,
  "clarification_question": "if needed or null"
}

Message:
${message}`;

    const result = await processAIRequest(
      prompt,
      config.geminiApiKey,
      conversationHistory,
      "emergency_classification",
    );

    const parsed = parseAIResponse(result.text || result);

    const llmClass = parsed.classification || "non_emergency";
    const llmConfidence =
      typeof parsed.confidence === "number" ? parsed.confidence : 0.5;

    if (
      llmClass === "emergency" &&
      llmConfidence >= EMERGENCY_CONFIDENCE_THRESHOLD
    ) {
      return {
        isEmergency: true,
        confidence: llmConfidence,
        needsClarification: false,
        classification: "emergency",
      };
    }

    if (llmClass === "needs_clarification") {
      return {
        isEmergency: false,
        confidence: llmConfidence,
        needsClarification: true,
        classification: "needs_clarification",
        clarificationQuestion:
          parsed.clarification_question ||
          "Are these symptoms happening right now and severe?",
      };
    }

    return {
      isEmergency: false,
      confidence: llmConfidence,
      needsClarification: false,
      classification: "non_emergency",
    };
  } catch (err) {
    logError("Emergency classifier fallback error", err);
    return {
      isEmergency: false,
      confidence: 0.5,
      needsClarification: false,
      classification: "non_emergency",
      error: true,
    };
  }
}

export { EMERGENCY_CONFIDENCE_THRESHOLD };
