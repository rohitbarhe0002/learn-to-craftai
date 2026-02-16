import { isClient } from "../config";

const STORAGE_KEYS = {
  ACTIVE_CHAT_ID: "healthchat_active_conversation",
  ACTIVE_NAV: "healthchat_active_nav",
};

export function getActiveConversationId() {
  if (!isClient()) return null;
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_CHAT_ID);
  } catch {
    return null;
  }
}

export function setActiveConversationId(conversationId) {
  if (!isClient()) return;
  try {
    if (conversationId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CHAT_ID, conversationId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_CHAT_ID);
    }
  } catch {}
}

export function getActiveNav() {
  if (!isClient()) return null;
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_NAV);
  } catch {
    return null;
  }
}

export function setActiveNav(navId) {
  if (!isClient()) return;
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_NAV, navId);
  } catch {}
}
