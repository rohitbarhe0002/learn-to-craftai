const LOCATION_PATTERNS = [
  {
    pattern:
      /\bin\s+([A-Z][a-zA-Z\s]+?)(?:\s*[,.]|\s+(?:city|area|district|region)|$)/i,
    weight: 0.9,
  },
  {
    pattern:
      /\bat\s+([A-Z][a-zA-Z\s]+?)(?:\s*[,.]|\s+(?:city|area|district|region)|$)/i,
    weight: 0.85,
  },
  { pattern: /\bnear\s+([A-Z][a-zA-Z\s]+?)(?:\s*[,.]|$)/i, weight: 0.85 },
  { pattern: /\baround\s+([A-Z][a-zA-Z\s]+?)(?:\s*[,.]|$)/i, weight: 0.8 },
  { pattern: /\bfrom\s+([A-Z][a-zA-Z\s]+?)(?:\s*[,.]|$)/i, weight: 0.7 },

  { pattern: /([A-Z][a-zA-Z\s]+?)\s+(?:me|mein|mai)\b/i, weight: 0.9 },
  { pattern: /([A-Z][a-zA-Z\s]+?)\s+(?:ke\s+paas|k\s+pass)\b/i, weight: 0.85 },
  {
    pattern: /([A-Z][a-zA-Z\s]+?)\s+(?:area|shehar|city)\s+(?:me|mein|mai)\b/i,
    weight: 0.9,
  },
  {
    pattern: /\b(?:me|mein|mai)\s+([A-Z][a-zA-Z\s]+?)(?:\s*[,.]|$)/i,
    weight: 0.85,
  },

  {
    pattern:
      /\b(?:doctors?|hospitals?|clinics?)\s+(?:in|at|near)?\s*([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)\b/i,
    weight: 0.85,
  },

  {
    pattern:
      /(?:find|search|show|get|looking for|chahiye|chahte)\s+.*?\s+([A-Z][a-zA-Z\s]+?)$/i,
    weight: 0.75,
  },
];

const NOISE_WORDS = new Set([
  "doctor",
  "doctors",
  "hospital",
  "hospitals",
  "clinic",
  "clinics",
  "cardiologist",
  "dermatologist",
  "pediatrician",
  "gynecologist",
  "orthopedic",
  "specialist",
  "physician",
  "surgeon",
  "dentist",
  "eye",
  "heart",
  "skin",
  "best",
  "good",
  "top",
  "nearby",
  "near",
  "me",
  "please",
  "find",
  "show",
  "want",
  "need",
  "looking",
  "search",
  "chahiye",
  "chahte",
  "batao",
  "dikhao",
  "the",
  "a",
  "an",
  "some",
  "any",
  "my",
  "your",
  "this",
  "that",
]);

const PROXIMITY_KEYWORDS = [
  "near me",
  "nearby",
  "close by",
  "around me",
  "in my area",
  "mere paas",
  "mere area",
  "mere yahan",
  "pass me",
  "aas paas",
];

/**
 * Extracts location from user message text
 * @param {string} text - User message
 * @returns {{ location: string|null, confidence: number, isProximityRequest: boolean }}
 */
export function extractLocation(text) {
  if (!text || typeof text !== "string") {
    return { location: null, confidence: 0, isProximityRequest: false };
  }

  const normalizedText = text.trim();

  const isProximityRequest = PROXIMITY_KEYWORDS.some((kw) =>
    normalizedText.toLowerCase().includes(kw),
  );

  let bestMatch = { location: null, confidence: 0 };

  for (const { pattern, weight } of LOCATION_PATTERNS) {
    const match = normalizedText.match(pattern);

    if (match && match[1]) {
      const extracted = cleanLocation(match[1]);

      if (extracted && isValidLocation(extracted)) {
        const confidence = calculateConfidence(
          extracted,
          weight,
          normalizedText,
        );

        if (confidence > bestMatch.confidence) {
          bestMatch = { location: extracted, confidence };
        }
      }
    }
  }

  return {
    location: bestMatch.location,
    confidence: bestMatch.confidence,
    isProximityRequest,
  };
}

function cleanLocation(loc) {
  if (!loc) return null;

  const cleaned = loc
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[,.]$/, "")
    .split(" ")
    .filter((word) => !NOISE_WORDS.has(word.toLowerCase()))
    .join(" ")
    .trim();

  if (!cleaned) return null;
  return cleaned
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function isValidLocation(loc) {
  if (!loc || loc.length < 2 || loc.length > 50) return false;

  if (!/^[A-Z]/.test(loc)) return false;

  if (NOISE_WORDS.has(loc.toLowerCase())) return false;

  if (/^\d+$/.test(loc)) return false;

  if (!/[a-zA-Z]/.test(loc)) return false;

  return true;
}

function calculateConfidence(location, baseWeight, fullText) {
  let confidence = baseWeight;

  const regex = new RegExp(
    location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    "gi",
  );
  const occurrences = (fullText.match(regex) || []).length;
  if (occurrences > 1) confidence += 0.05;

  if (location.includes(" ")) confidence += 0.05;

  return Math.min(confidence, 1.0);
}

/**
 * Determines if location should be used based on confidence threshold
 * @param {{ location: string|null, confidence: number }} extractionResult
 * @param {number} threshold - Confidence threshold (default: 0.7)
 * @returns {boolean}
 */
export function shouldUseExtractedLocation(extractionResult, threshold = 0.7) {
  return (
    extractionResult.location !== null &&
    extractionResult.confidence >= threshold
  );
}
