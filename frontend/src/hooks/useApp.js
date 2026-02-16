'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import {
  getActiveConversationId,
  setActiveConversationId,
  getActiveNav,
  setActiveNav as saveActiveNav,
} from '../services/chatStorage';

const PANEL_NAV_IDS = {
  TOPICS: 'topics',
  HISTORY: 'history',
};

export function useApp() {
  const [activeNav, setActiveNav] = useState(PANEL_NAV_IDS.TOPICS);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [pendingMessage, setPendingMessage] = useState(null);
  const [chatKey, setChatKey] = useState(0);
  const [isHydrated, setIsHydrated] = useState(false);
  const restoredRef = useRef(false);

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;

    const savedConversationId = getActiveConversationId();
    const savedNav = getActiveNav();

    if (savedConversationId) {
      setSelectedConversationId(savedConversationId);
      setChatKey(prev => prev + 1);
    }

    if (savedNav && Object.values(PANEL_NAV_IDS).includes(savedNav)) {
      setActiveNav(savedNav);
    } else if (savedConversationId) {
      setActiveNav(PANEL_NAV_IDS.HISTORY);
    }

    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    setActiveConversationId(selectedConversationId);
  }, [selectedConversationId, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    saveActiveNav(activeNav);
  }, [activeNav, isHydrated]);

  const startNewChat = useCallback(() => {
    setSelectedConversationId(null);
    setPendingMessage(null);
    setSelectedTopicId(null);
    setChatKey(prev => prev + 1);
  }, []);

  const handleNavChange = useCallback((navId) => {
    if (navId === 'new_chat') {
      startNewChat();
      setActiveNav(PANEL_NAV_IDS.TOPICS);
      return;
    }
    setActiveNav(navId);
  }, [startNewChat]);

  const handleTopicSelect = useCallback((topic) => {
    setSelectedTopicId(topic.id);
  }, []);

  const handleTopicMessage = useCallback((message) => {
    setPendingMessage(message);
    setSelectedConversationId(null);
    setChatKey(prev => prev + 1);
    setTimeout(() => setPendingMessage(null), 100);
  }, []);

  const handleSelectConversation = useCallback((conversationId) => {
    setSelectedConversationId(conversationId);
    setChatKey(prev => prev + 1);
  }, []);

  return {
    activeNav,
    selectedTopicId,
    selectedConversationId,
    pendingMessage,
    chatKey,
    isHydrated,
    handleNavChange,
    handleTopicSelect,
    handleTopicMessage,
    handleSelectConversation,
    startNewChat,
  };
}
