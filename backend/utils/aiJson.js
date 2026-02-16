import { logInfo, logWarn, logError } from "./logger.js";
import { processAIRequest } from "../services/ai.service.js";
import { config } from "./config.js";

export function safeExtractJson(text) {
  if (!text || typeof text !== "string") return null;
  const cleaned = text
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();
  const open = cleaned.indexOf("{");
  const close = cleaned.lastIndexOf("}");
  if (open === -1 || close === -1 || close <= open) return null;
  return cleaned.slice(open, close + 1);
}

export function safeParseJson(text) {
  if (!text || typeof text !== "string") return null;
  try {
    return JSON.parse(text);
  } catch {}

  const extracted = safeExtractJson(text);
  if (!extracted) return null;

  try {
    return JSON.parse(extracted);
  } catch {}
  try {
    return JSON.parse(extracted.replace(/,\s*([}\]])/g, "$1"));
  } catch {}

  return null;
}

const CONTRACT_SCHEMA = `{
  "type": "follow_up_questions" | "health_guidance",
  "topic": "<topic string>",
  "summary": "<1-2 sentence summary>",
  "questions": [{"id": "q1", "text": "<question>"}],
  "guidance": [{"title": "<section title>", "text": "<section content>"}],
  "image": null
}`;

function buildRepairPrompt(rawText) {
  return `Convert the following medical text into ONLY valid JSON matching the schema below.
No markdown. No backticks. No explanation. Return ONLY the JSON object.

SCHEMA:
${CONTRACT_SCHEMA}

RULES:
- "type" must be exactly "follow_up_questions" or "health_guidance".
- If the text asks the user questions, use type "follow_up_questions" with items in "questions".
- If the text provides medical guidance/advice, use type "health_guidance" with sections in "guidance".
- "image" is always null.

TEXT:
${rawText.slice(0, 3000)}`;
}

export function normalizeSymptomResponse(
  parsed,
  expectedType,
  topic = "Health Assessment",
) {
  if (!parsed || typeof parsed !== "object") return null;

  const hasQuestions =
    Array.isArray(parsed.questions) && parsed.questions.length > 0;
  const hasGuidance =
    (Array.isArray(parsed.guidance) && parsed.guidance.length > 0) ||
    parsed.possible_causes?.length > 0 ||
    parsed.self_care?.length > 0;

  let type;
  if (hasQuestions && !hasGuidance) {
    type = "follow_up_questions";
  } else if (hasGuidance && !hasQuestions) {
    type = "health_guidance";
  } else if (
    parsed.type === "follow_up_questions" ||
    parsed.type === "health_guidance"
  ) {
    type = parsed.type;
  } else {
    type = expectedType || "health_guidance";
  }

  if (type === "follow_up_questions") {
    const questions = (parsed.questions || []).map((q, i) => ({
      id: q.id || q.field || `q${i + 1}`,
      text: q.text || q.question || String(q),
    }));
    if (Array.isArray(parsed.optional_questions)) {
      parsed.optional_questions.forEach((q, i) => {
        questions.push({
          id: q.id || q.field || `opt${i + 1}`,
          text: q.text || q.question || String(q),
        });
      });
    }
    return {
      type: "follow_up_questions",
      topic: parsed.topic || topic,
      summary:
        parsed.summary ||
        parsed.title ||
        parsed.note ||
        "A few quick questions to understand your situation.",
      questions,
      guidance: [],
      image: parsed.image || null,
    };
  }

  if (Array.isArray(parsed.guidance) && parsed.guidance.length > 0) {
    return {
      type: "health_guidance",
      topic: parsed.topic || topic,
      summary: parsed.summary || "",
      questions: [],
      guidance: parsed.guidance.map((g) => ({
        title: g.title || "Info",
        text: g.text || "",
      })),
      image: parsed.image || null,
    };
  }

  const guidance = [];

  if (parsed.possible_causes?.length) {
    const text = parsed.possible_causes
      .map((c) =>
        typeof c === "string"
          ? c
          : `${c.name}${c.reason || c.why_possible ? " \u2014 " + (c.reason || c.why_possible) : ""}`,
      )
      .join("\n");
    guidance.push({ title: "Possible Causes", text });
  }
  if (parsed.self_care?.length) {
    guidance.push({
      title: "Self-Care Tips",
      text: parsed.self_care.join("\n"),
    });
  }
  if (parsed.commonly_used_otc_options?.length) {
    const text = parsed.commonly_used_otc_options
      .map(
        (o) =>
          `${o.name} \u2014 ${o.purpose}${o.precautions ? " (" + o.precautions + ")" : ""}`,
      )
      .join("\n");
    guidance.push({ title: "Common OTC Options", text });
  }
  const doctorItems = parsed.when_to_see_doctor || parsed.when_to_see_a_doctor;
  if (doctorItems?.length) {
    guidance.push({
      title: "When to See a Doctor",
      text: doctorItems.join("\n"),
    });
  }
  if (parsed.emergency_warning?.length) {
    guidance.push({
      title: "Emergency Warning",
      text: parsed.emergency_warning.join("\n"),
    });
  }
  if (parsed.disclaimer) {
    guidance.push({ title: "Disclaimer", text: parsed.disclaimer });
  }

  if (guidance.length === 0 && parsed.summary) {
    guidance.push({ title: "Guidance", text: parsed.summary });
  }

  return {
    type: "health_guidance",
    topic: parsed.topic || topic,
    summary:
      parsed.summary || "Based on your details, here is some general guidance.",
    questions: [],
    guidance,
    image: parsed.image || null,
  };
}

export function createParseErrorPayload(topic = "Health Assessment") {
  return {
    type: "error",
    topic,
    summary: "Could not parse AI response. Please retry.",
    questions: [],
    guidance: [],
    image: null,
  };
}

export async function parseSymptomResponse(
  rawText,
  expectedType,
  topic,
  conversationId,
) {
  let parsed = safeParseJson(rawText);
  if (parsed) {
    logInfo("Symptom JSON parsed on first attempt", { conversationId });
    return normalizeSymptomResponse(parsed, expectedType, topic);
  }

  logWarn("Symptom JSON parse failed, attempting repair", {
    conversationId,
    preview: rawText.slice(0, 300),
  });

  try {
    const repairPrompt = buildRepairPrompt(rawText);
    const repairResult = await processAIRequest(
      repairPrompt,
      config.geminiApiKey,
      [],
      "json_repair",
    );
    const repairText = repairResult.text || "";

    logInfo("Repair response (truncated)", {
      conversationId,
      preview: repairText.slice(0, 300),
    });

    parsed = safeParseJson(repairText);
    if (parsed) {
      logInfo("Symptom JSON parsed after repair", { conversationId });
      return normalizeSymptomResponse(parsed, expectedType, topic);
    }
  } catch (repairErr) {
    logError("JSON repair call failed", repairErr, { conversationId });
  }

  logError("All JSON parsing attempts failed for symptom response", null, {
    conversationId,
  });
  return createParseErrorPayload(topic);
}
