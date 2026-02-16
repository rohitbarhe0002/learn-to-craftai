import { detectIntent, processAIRequest } from "./ai.service.js";
import {
  buildIntentDetectionPrompt,
  buildDiseaseInformationPrompt,
  buildConversationalResponsePrompt,
  buildGreetingPrompt,
  buildSymptomFollowUpQuestionsPrompt,
  buildSymptomGuidancePrompt,
  buildEmergencyResponsePrompt,
  buildEmergencyClarificationResponse,
  buildTopicInformationPrompt,
  buildAcknowledgmentPrompt,
  getFallbackResponse,
  getDownloadReportResponse,
} from "../utils/prompts.js";
import { parseAIResponse, hasValidGrounding } from "../utils/responseParser.js";
import { parseSymptomResponse } from "../utils/aiJson.js";
import {
  createConversation,
  ensureConversationExists,
  saveUserMessage,
  saveAssistantMessage,
  getConversationHistory,
  getConversationUserDetails,
  saveConversationLocation,
  getConversationLocation,
  savePendingIntent,
  getPendingIntent,
  clearPendingIntent,
} from "../db/database.js";
import { config } from "../utils/config.js";
import { logInfo, logError, logWarn } from "../utils/logger.js";
import {
  extractLocation,
  shouldUseExtractedLocation,
} from "../utils/extractLocation.js";
import {
  searchHealthcare,
  createLocationRequiredResponse,
} from "./doctorSearch.service.js";
import {
  classifyEmergency,
  EMERGENCY_CONFIDENCE_THRESHOLD,
} from "./emergencyClassifier.service.js";

const LOCATION_CONFIDENCE_THRESHOLD = 0.7;

function isEmergencyConfirmMessage(text = "") {
  const t = text.toLowerCase().trim();
  const yes = [
    "yes",
    "yeah",
    "yep",
    "i need immediate help",
    "need help",
    "help",
    "emergency",
    "haan",
    "ha",
    "ji",
    "immediate help",
  ];
  return yes.some((p) => t.includes(p));
}

function isEmergencyDenyMessage(text = "") {
  const t = text.toLowerCase().trim();
  const no = [
    "no",
    "nope",
    "nahi",
    "i am just asking for information",
    "i'm asking for information",
    "just asking",
    "information",
  ];
  return no.some((p) => t.includes(p));
}

function findLastUserSymptomMessage(history = []) {
  const skip = [
    "i am just asking for information",
    "i'm asking for information",
    "no",
    "nahi",
    "yes",
    "help",
  ];
  for (let i = history.length - 1; i >= 0; i--) {
    const msg = history[i];
    if (msg.role !== "user") continue;
    const txt = (msg.content || "").trim();
    if (!txt) continue;
    if (
      skip.some((x) => txt.toLowerCase() === x || txt.toLowerCase().includes(x))
    )
      continue;
    return txt;
  }
  return null;
}

function hasActiveSymptomContext(history = []) {
  return history.some((msg) => {
    if (msg.role !== "assistant") return false;
    const c = msg.content || "";
    return (
      c.includes("follow_up_questions") ||
      c.includes("health_guidance") ||
      c.includes("symptom_assessment")
    );
  });
}

function extractTopicFromHistory(history, currentMessage) {
  const firstUser = history.find((m) => m.role === "user");
  const text = firstUser?.content || currentMessage || "";
  const match = text.match(
    /(?:tell me about|about|i have|suffering from|experiencing)\s+(.+?)(?:\.|,|\?|$)/i,
  );
  if (match) return match[1].trim();
  return text.length > 60 ? text.slice(0, 60) + "..." : text;
}

async function processEmergencyGating(userMessage, history = []) {
  try {
    const classification = await classifyEmergency(userMessage, history);
    logInfo("Emergency gating result", {
      classification: classification.classification,
      confidence: classification.confidence,
      needsClarification: classification.needsClarification,
    });
    return classification;
  } catch (error) {
    logError("Emergency gating error", error);
    return {
      isEmergency: false,
      confidence: 0,
      needsClarification: false,
      classification: "non_emergency",
      error: true,
    };
  }
}

async function handleEmergencyResponse(conversationId, userMessage, history) {
  await saveUserMessage(conversationId, userMessage, "emergency");

  const prompt = buildEmergencyResponsePrompt(userMessage, history);
  const result = await processAIRequest(
    prompt,
    config.geminiApiKey,
    history,
    "emergency",
  );

  let aiResponse;
  try {
    aiResponse = parseAIResponse(result.text || result);
    aiResponse.type = "emergency";
  } catch {
    aiResponse = {
      type: "emergency",
      urgentAction: "Call 112 (Emergency) or 102 (Ambulance) immediately",
      message:
        "This appears to be an emergency situation. Please seek immediate medical help.",
      doNow: [
        "Call emergency services (112) immediately",
        "If possible, go to the nearest hospital",
        "Stay calm and don't panic",
      ],
      doNotDo: ["Do not delay seeking help"],
      disclaimer:
        "This is an emergency. Call 112 or go to the nearest hospital immediately.",
    };
  }

  await saveAssistantMessage(
    conversationId,
    JSON.stringify(aiResponse),
    "emergency",
  );
  logWarn("EMERGENCY RESPONSE TRIGGERED", { conversationId });
  return {
    conversation_id: conversationId,
    response: aiResponse,
    isEmergency: true,
  };
}

async function handleEmergencyClarification(
  conversationId,
  userMessage,
  clarificationQuestion,
) {
  await saveUserMessage(
    conversationId,
    userMessage,
    "emergency_clarification_pending",
  );

  const response = buildEmergencyClarificationResponse(
    userMessage,
    clarificationQuestion,
  );
  await saveAssistantMessage(
    conversationId,
    JSON.stringify(response),
    "emergency_clarification",
  );
  await savePendingIntent(conversationId, "emergency_clarification", "pending");

  logInfo("Emergency clarification requested", { conversationId });
  return {
    conversation_id: conversationId,
    response,
    isEmergency: false,
    needsClarification: true,
  };
}

async function handlePendingLocationIntent(
  conversationId,
  pendingIntent,
  userMessage,
  location,
  storedLocation,
  history,
) {
  const locationExtraction = extractLocation(userMessage);
  const hasExtracted = shouldUseExtractedLocation(
    locationExtraction,
    LOCATION_CONFIDENCE_THRESHOLD,
  );
  const effectiveGps = location || storedLocation;

  if (!hasExtracted && !effectiveGps) return null;

  await saveUserMessage(conversationId, userMessage, "location_response");
  await clearPendingIntent(conversationId);

  const response = await searchHealthcare({
    userMessage,
    resourceType: pendingIntent.resourceType,
    locationText: hasExtracted ? locationExtraction.location : null,
    gpsLocation: hasExtracted ? null : effectiveGps,
    conversationHistory: history,
  });

  await saveAssistantMessage(
    conversationId,
    JSON.stringify(response),
    "healthcare_list",
  );
  return { conversation_id: conversationId, response, isEmergency: false };
}

async function handleHealthcareSearch(
  conversationId,
  userMessage,
  resourceType,
  location,
  storedLocation,
  history,
) {
  const locationExtraction = extractLocation(userMessage);
  const hasExtracted = shouldUseExtractedLocation(
    locationExtraction,
    LOCATION_CONFIDENCE_THRESHOLD,
  );
  const effectiveGps = location || storedLocation;

  let response;
  if (hasExtracted) {
    await clearPendingIntent(conversationId);
    response = await searchHealthcare({
      userMessage,
      resourceType,
      locationText: locationExtraction.location,
      conversationHistory: history,
    });
  } else if (effectiveGps) {
    await clearPendingIntent(conversationId);
    response = await searchHealthcare({
      userMessage,
      resourceType,
      gpsLocation: effectiveGps,
      conversationHistory: history,
    });
  } else {
    await savePendingIntent(
      conversationId,
      "healthcare_location_search",
      resourceType,
    );
    response = createLocationRequiredResponse();
  }

  const responseType =
    response.type === "LOCATION_REQUIRED"
      ? "location_request"
      : "healthcare_list";
  await saveAssistantMessage(
    conversationId,
    JSON.stringify(response),
    responseType,
  );
  return { conversation_id: conversationId, response, isEmergency: false };
}

async function handleSymptomAssessment(
  conversationId,
  userMessage,
  history,
  conversationUserDetails,
) {
  const collectedData = extractCoreDetailsFromHistory(history, userMessage);
  const coreFieldsPresent = [
    collectedData.age,
    collectedData.duration,
    collectedData.severity,
  ].filter(Boolean).length;
  const hasCoreDetails = coreFieldsPresent === 3;

  const followUpCount = history.filter(
    (msg) =>
      msg.role === "assistant" &&
      msg.content &&
      msg.content.includes('"type":"follow_up_questions"'),
  ).length;

  const shouldProvideGuidance =
    hasCoreDetails ||
    (followUpCount >= 1 && coreFieldsPresent >= 2) ||
    (followUpCount >= 2 && coreFieldsPresent >= 1);

  const expectedType = shouldProvideGuidance
    ? "health_guidance"
    : "follow_up_questions";
  const topic = extractTopicFromHistory(history, userMessage);

  const prompt = shouldProvideGuidance
    ? buildSymptomGuidancePrompt(
        userMessage,
        collectedData,
        history,
        conversationUserDetails,
      )
    : buildSymptomFollowUpQuestionsPrompt(
        userMessage,
        collectedData,
        history,
        conversationUserDetails,
      );

  logInfo("Symptom assessment started", {
    conversationId,
    expectedType,
    coreFieldsPresent,
    followUpCount,
    topic,
  });

  const result = await processAIRequest(
    prompt,
    config.geminiApiKey,
    history,
    "symptom_assessment",
  );
  const rawText = result?.text || "";
  console.log("RAW_AI_TEXT:", result?.text || result);

  logInfo("Symptom AI raw (truncated)", {
    conversationId,
    preview: rawText.slice(0, 300),
  });

  const aiResponse = await parseSymptomResponse(
    rawText,
    expectedType,
    topic,
    conversationId,
  );

  await saveAssistantMessage(
    conversationId,
    JSON.stringify(aiResponse),
    aiResponse.type,
  );

  logInfo("Symptom assessment completed", {
    conversationId,
    responseType: aiResponse.type,
    topic: aiResponse.topic,
  });

  return {
    conversation_id: conversationId,
    response: aiResponse,
    isEmergency: false,
  };
}

async function handleTopicInformation(
  conversationId,
  userMessage,
  history,
  conversationUserDetails,
) {
  const prompt = buildTopicInformationPrompt(
    userMessage,
    conversationUserDetails,
  );

  let aiResponse;
  try {
    const result = await processAIRequest(
      prompt,
      config.geminiApiKey,
      history,
      "topic_information",
    );
    aiResponse = parseAIResponse(result.text || result);
    aiResponse.type = "topic_information";
  } catch (error) {
    logError("Error in topic information", error, { conversationId });
    aiResponse = {
      type: "topic_information",
      topic_title: "Health Topic",
      explanation:
        "This is an important health topic. Understanding it helps make informed decisions.",
      key_points: [
        "Consult professionals for personalized guidance",
        "Maintain balanced habits",
        "Regular check-ups help monitor health",
      ],
      next_actions: [
        "Ask about specific symptoms",
        "Search for specialists nearby",
      ],
      disclaimer: "This information is for educational purposes only.",
    };
  }

  await saveAssistantMessage(
    conversationId,
    JSON.stringify(aiResponse),
    "topic_information",
  );
  return {
    conversation_id: conversationId,
    response: aiResponse,
    isEmergency: false,
  };
}

export async function processChatRequest(
  userMessage,
  conversationId = null,
  userDetails = null,
  location = null,
) {
  logInfo("Processing chat request", {
    hasConversationId: !!conversationId,
    messageLength: userMessage.length,
  });

  let resourceType = "hospital";
  let currentConversationId = conversationId;

  if (!currentConversationId) {
    currentConversationId = await createConversation(userDetails);
    logInfo("New conversation created", {
      conversationId: currentConversationId,
    });
  } else {
    await ensureConversationExists(currentConversationId);
  }

  const [conversationUserDetails, storedLocation, history] = await Promise.all([
    getConversationUserDetails(currentConversationId),
    getConversationLocation(currentConversationId),
    getConversationHistory(currentConversationId, 20),
  ]);

  if (location && !storedLocation) {
    await saveConversationLocation(currentConversationId, location);
  }

  const pendingIntent = await getPendingIntent(currentConversationId);

  if (pendingIntent?.intent === "emergency_clarification") {
    if (
      isEmergencyConfirmMessage(userMessage) &&
      !isEmergencyDenyMessage(userMessage)
    ) {
      await clearPendingIntent(currentConversationId);
      return handleEmergencyResponse(
        currentConversationId,
        userMessage,
        history,
      );
    }
    if (isEmergencyDenyMessage(userMessage)) {
      await clearPendingIntent(currentConversationId);
      await saveUserMessage(
        currentConversationId,
        userMessage,
        "emergency_clarification_response",
      );
      const effectiveMessage =
        findLastUserSymptomMessage(history) || "I have a health concern.";
      const updatedHistory = await getConversationHistory(
        currentConversationId,
        20,
      );
      return handleSymptomAssessment(
        currentConversationId,
        effectiveMessage,
        updatedHistory,
        conversationUserDetails,
      );
    }
  }

  if (pendingIntent?.intent === "healthcare_location_search") {
    const result = await handlePendingLocationIntent(
      currentConversationId,
      pendingIntent,
      userMessage,
      location,
      storedLocation,
      history,
    );
    if (result) return result;
  }

  const emergencyGating = await processEmergencyGating(userMessage, history);

  if (
    emergencyGating.isEmergency &&
    emergencyGating.confidence >= EMERGENCY_CONFIDENCE_THRESHOLD
  ) {
    return handleEmergencyResponse(currentConversationId, userMessage, history);
  }
  if (emergencyGating.needsClarification) {
    return handleEmergencyClarification(
      currentConversationId,
      userMessage,
      emergencyGating.clarificationQuestion,
    );
  }

  const activeSymptomCtx = hasActiveSymptomContext(history);
  let detectedIntent = "disease_information";

  try {
    const intentPrompt = buildIntentDetectionPrompt(userMessage, history);
    const intentResult = await detectIntent(
      intentPrompt,
      config.geminiApiKey,
      userMessage,
      history,
    );
    const intentData = parseAIResponse(intentResult.text || intentResult);
    resourceType = intentData.resource_type || "hospital";
    detectedIntent = intentData.intent || "disease_information";
  } catch {
    logWarn("Intent detection failed — defaulting", {
      conversationId: currentConversationId,
    });
  }

  if (
    activeSymptomCtx &&
    ![
      "healthcare_location_search",
      "download_report",
      "greeting",
      "acknowledgment",
      "topic_information",
      "emergency",
    ].includes(detectedIntent)
  ) {
    detectedIntent = "symptom_assessment";
  }

  await saveUserMessage(currentConversationId, userMessage, detectedIntent);

  if (detectedIntent === "healthcare_location_search") {
    return handleHealthcareSearch(
      currentConversationId,
      userMessage,
      resourceType,
      location,
      storedLocation,
      history,
    );
  }

  if (detectedIntent === "download_report") {
    const dlResp = getDownloadReportResponse();
    await saveAssistantMessage(
      currentConversationId,
      JSON.stringify(dlResp),
      "download_report",
    );
    return {
      conversation_id: currentConversationId,
      response: dlResp,
      isEmergency: false,
    };
  }

  if (detectedIntent === "symptom_assessment") {
    const updatedHistory = await getConversationHistory(
      currentConversationId,
      20,
    );
    return handleSymptomAssessment(
      currentConversationId,
      userMessage,
      updatedHistory,
      conversationUserDetails,
    );
  }

  if (detectedIntent === "topic_information") {
    const updatedHistory = await getConversationHistory(
      currentConversationId,
      20,
    );
    return handleTopicInformation(
      currentConversationId,
      userMessage,
      updatedHistory,
      conversationUserDetails,
    );
  }

  let responsePrompt;
  let responseType;

  if (detectedIntent === "greeting") {
    responsePrompt = buildGreetingPrompt(userMessage, conversationUserDetails);
    responseType = "greeting";
  } else if (detectedIntent === "acknowledgment") {
    responsePrompt = buildAcknowledgmentPrompt(
      userMessage,
      conversationUserDetails,
    );
    responseType = "acknowledgment";
  } else if (
    detectedIntent === "disease_information" ||
    detectedIntent === "new_topic"
  ) {
    responsePrompt = buildDiseaseInformationPrompt(
      userMessage,
      conversationUserDetails,
    );
    responseType = "disease_information";
  } else {
    responsePrompt = buildConversationalResponsePrompt(
      userMessage,
      detectedIntent,
      conversationUserDetails,
      history,
    );
    responseType = "conversational";
  }

  let aiResponse;
  try {
    const result = await processAIRequest(
      responsePrompt,
      config.geminiApiKey,
      history,
      detectedIntent,
    );

    if (
      responseType === "disease_information" &&
      !hasValidGrounding(result.groundingMetadata)
    ) {
      aiResponse = getFallbackResponse();
      responseType = "fallback";
    } else {
      aiResponse = parseAIResponse(result.text || result);
    }
  } catch (error) {
    logError("AI processing error", error, {
      conversationId: currentConversationId,
    });
    aiResponse = getFallbackResponse();
    responseType = "fallback";
  }

  await saveAssistantMessage(
    currentConversationId,
    JSON.stringify(aiResponse),
    responseType,
  );
  return {
    conversation_id: currentConversationId,
    response: aiResponse,
    isEmergency: false,
  };
}

function extractCoreDetailsFromHistory(history, currentMessage) {
  const collectedData = {
    age: null,
    duration: null,
    severity: null,
    symptoms: [],
    temperature: null,
  };

  const allText = history
    .filter((msg) => msg.role === "user")
    .map((msg) => msg.content)
    .concat([currentMessage])
    .join(" ");

  for (const p of [
    /age[:\s]+(\d{1,3})\s*(?:years?|yrs?)?/i,
    /(\d{1,3})\s*(?:years?|yrs?)\s*old/i,
    /(\d{1,3})\s*(?:y\.?o\.?|yo)/i,
    /\bmy age is (\d{1,3})\b/i,
    /^(\d{1,3})$/m,
  ]) {
    const m = allText.match(p);
    if (m && parseInt(m[1]) > 0 && parseInt(m[1]) < 120) {
      collectedData.age = parseInt(m[1]);
      break;
    }
  }

  for (const p of [
    /duration[:\s]+(\d+)\s*(hours?|days?|weeks?|months?)/i,
    /(?:since|for|from|past)\s*([\w\s]+?)(?:\s*ago|\s*now|\.|,|$)/i,
    /(\d+)\s*(hours?|days?|weeks?|months?|minutes?)/i,
    /(yesterday|today|last night|this morning|few days|couple of days|a week|a day|comes and goes)/i,
  ]) {
    const m = allText.match(p);
    if (m) {
      collectedData.duration = m[1] + (m[2] ? " " + m[2] : "");
      break;
    }
  }

  const severityMap = {
    mild: 3,
    moderate: 5,
    severe: 7,
    "very severe": 8,
    extreme: 9,
    unbearable: 10,
  };
  for (const p of [
    /(\d{1,2})\s*(?:\/\s*10|out of 10|on 10)/i,
    /severity[:\s]+(\d{1,2})(?:\s*\/\s*10)?/i,
    /(mild|moderate|severe|very severe|extreme|unbearable)/i,
  ]) {
    const m = allText.match(p);
    if (m) {
      collectedData.severity = /\d/.test(m[1])
        ? parseInt(m[1])
        : severityMap[m[1].toLowerCase()] || m[1];
      break;
    }
  }

  const tempMatch = allText.match(
    /(\d{2,3}(?:\.\d)?)\s*(?:°|degrees?)?\s*(?:f|fahrenheit|c|celsius)?/i,
  );
  if (tempMatch) {
    const t = parseFloat(tempMatch[1]);
    if (t > 35 && t < 108) collectedData.temperature = t;
  }

  const keywords = [
    "fever",
    "cough",
    "cold",
    "headache",
    "body pain",
    "fatigue",
    "weakness",
    "nausea",
    "vomiting",
    "diarrhea",
    "sore throat",
    "runny nose",
    "congestion",
    "chest pain",
    "breathlessness",
    "rash",
    "dizziness",
    "stomach pain",
    "back pain",
    "joint pain",
  ];
  const lower = allText.toLowerCase();
  for (const s of keywords) {
    if (lower.includes(s)) collectedData.symptoms.push(s);
  }

  return collectedData;
}
