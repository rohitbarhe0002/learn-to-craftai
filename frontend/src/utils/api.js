import { BACKEND_URL } from "../config";

const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
};

async function apiFetch(endpoint, options = {}) {
  const response = await fetch(`${BACKEND_URL}${endpoint}`, {
    headers: DEFAULT_HEADERS,
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error || `HTTP error! status: ${response.status}`,
    );
  }

  return response.json();
}

export async function sendMessage(
  userMessage,
  conversationId = null,
  location = null,
  signal = null,
) {
  const requestBody = {
    disease: userMessage.trim(),
    ...(conversationId && { conversation_id: conversationId }),
    ...(location && { location }),
  };

  const data = await apiFetch("/chat", {
    method: "POST",
    body: JSON.stringify(requestBody),
    ...(signal && { signal }),
  });

  if (!data.response) {
    throw new Error("Invalid API response: missing response field");
  }

  return {
    response: data.response,
    conversation_id: data.conversation_id,
  };
}

export async function getConversations(limit = 100) {
  const data = await apiFetch(`/chat/conversations?limit=${limit}`);
  return data.conversations || [];
}

export async function getConversationById(conversationId) {
  const data = await apiFetch(`/chat/conversations/${conversationId}`);
  return data.conversation;
}

export async function deleteConversation(conversationId) {
  await apiFetch(`/chat/conversations/${conversationId}`, {
    method: "DELETE",
  });
  return true;
}
