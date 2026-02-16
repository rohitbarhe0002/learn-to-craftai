import { processAIRequest } from "./ai.service.js";
import { parseAIResponse } from "../utils/responseParser.js";
import { config } from "../utils/config.js";
import { logInfo } from "../utils/logger.js";

function buildHealthcareSearchPrompt({ userMessage, resourceType, locationText, gpsLocation, isAskingForContact }) {
  const locationInfo = locationText
    ? `User-provided location: "${locationText}"`
    : `GPS coordinates: Lat ${gpsLocation.lat}, Lng ${gpsLocation.lng}`;

  return `
You are an AI Health Assistant helping users find nearby doctors or hospitals.

${locationInfo}

User request:
"${userMessage}"

ABSOLUTE RULES (NON-NEGOTIABLE):
1. Do NOT invent or guess phone numbers, clinic addresses, or personal contact details.
2. Do NOT claim that you can directly contact doctors on the user's behalf.
3. Location is CONFIRMED - do NOT ask for location again.

${isAskingForContact ? `
CONTACT DETAILS REQUESTED:
The user is asking for contact information. You MUST:
- Acknowledge their request politely
- Explain that verified contact details require trusted sources
- Suggest alternatives: Google Maps, Practo, hospital websites
- Do NOT return an error or "unable to help" message
` : ""}

WHAT YOU MAY PROVIDE:
- Doctor/Hospital name
- Specialty
- Years of experience (approximate)
- General area name
- Brief description

WHAT YOU MUST NOT PROVIDE:
- Exact phone numbers
- Exact clinic addresses
- Personal contact details

RESPONSE FORMAT (JSON only, no markdown):
{
  "type": "healthcare_list",
  "resource_type": "${resourceType}",
  "location_confirmed": true,
  "extracted_location": "${locationText || "GPS-based"}",
  "note": "Results are approximate and for informational purposes only. For verified contact details, please use Google Maps or trusted healthcare platforms like Practo.",
  "items": [
    {
      "name": "Name of Doctor/Hospital",
      "specialty": "Specialty or Type",
      "description": "Brief description including approximate experience",
      "area": "General area name"
    }
  ],
  "next_steps": [
    "Search on Google Maps for verified contact details",
    "Check Practo or hospital official website",
    "Visit the nearest hospital directly for emergencies"
  ]
}
`;
}

export async function searchHealthcare({
  userMessage,
  resourceType = "hospital",
  locationText = null,
  gpsLocation = null,
  conversationHistory = [],
}) {
  const isAskingForContact = /\b(phone|number|contact|address|call|reach|whatsapp)\b/i.test(userMessage);

  const prompt = buildHealthcareSearchPrompt({
    userMessage,
    resourceType,
    locationText,
    gpsLocation,
    isAskingForContact,
  });

  const result = await processAIRequest(prompt, config.geminiApiKey, conversationHistory, "healthcare_list");
  const response = parseAIResponse(result.text);

  logInfo("Healthcare search completed", {
    itemCount: response.items?.length || 0,
    locationType: locationText ? "text" : "gps",
  });

  return response;
}

export function createLocationRequiredResponse() {
  return {
    type: "LOCATION_REQUIRED",
    message: "To find nearby healthcare services, please allow location access or share your city or area name in the chat.",
  };
}
