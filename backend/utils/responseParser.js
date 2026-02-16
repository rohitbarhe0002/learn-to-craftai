import { logError } from "./logger.js";

function cleanJsonString(jsonStr) {
  let cleaned = jsonStr
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");

  cleaned = cleaned.replace(/"([^"\\]*(\\.[^"\\]*)*)"/g, (match) => {
    return match
      .replace(/\n/g, "\\n")
      .replace(/\r/g, "\\r")
      .replace(/\t/g, "\\t")
      .replace(/[\x00-\x1F\x7F]/g, "");
  });

  cleaned = cleaned.replace(/,\s*([}\]])/g, "$1");
  return cleaned.trim();
}

export function parseAIResponse(text) {
  try {
    return JSON.parse(text);
  } catch {}

  try {
    const cleaned = cleanJsonString(text);
    return JSON.parse(cleaned);
  } catch {}

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      try {
        const cleanedExtract = cleanJsonString(jsonMatch[0]);
        return JSON.parse(cleanedExtract);
      } catch (error) {
        logError("Failed to parse JSON", error);
        throw new Error("AI response is not valid JSON");
      }
    }
  }

  logError("No JSON found in response");
  throw new Error("AI response is not valid JSON");
}

export function hasValidGrounding(groundingMetadata) {
  return (
    groundingMetadata &&
    groundingMetadata.groundingChunks &&
    groundingMetadata.groundingChunks.length > 0
  );
}
