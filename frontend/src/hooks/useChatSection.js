// 'use client';

// import { useState, useRef, useEffect, useTransition, useCallback, use } from 'react';
// import { sendMessage, getConversationById } from '../utils/api';
// import { setActiveConversationId } from '../services/chatStorage';

// const conversationCache = new Map();

// function getConversationPromise(id) {
//   if (!id) return null;
//   if (!conversationCache.has(id)) {
//     conversationCache.set(id, getConversationById(id));
//   }
//   return conversationCache.get(id);
// }

// function formatConversationMessages(messages) {
//   if (!messages) return [];
//   return messages.map((msg, index) => ({
//     id: msg.id || `msg-${index}-${Date.now()}`,
//     type: msg.role === 'user' ? 'user' : 'assistant',
//     content: msg.role === 'user' ? msg.content : JSON.parse(msg.content),
//   }));
// }

// function dedupeMessages(messages) {
//   const seen = new Set();
//   return messages.filter(msg => {
//     if (!msg.id) return true;
//     if (seen.has(msg.id)) return false;
//     seen.add(msg.id);
//     return true;
//   });
// }

// export function useChatSection({ initialConversationId, topicMessage }) {
//   const [messages, setMessages] = useState([]);
//   const [inputValue, setInputValue] = useState('');
//   const [conversationId, setConversationId] = useState(initialConversationId);
//   const [, startTransition] = useTransition();
//   const [isSending, setIsSending] = useState(false);
//   const [isEmergency, setIsEmergency] = useState(false);
//   const [location, setLocation] = useState(null);
//   const messagesEndRef = useRef(null);
//   const inputRef = useRef(null);
//   const processedTopicRef = useRef(null);
//   const abortControllerRef = useRef(null);
//   const initializedRef = useRef(false);

//   const conversationPromise = getConversationPromise(initialConversationId);
//   const initialConversation = conversationPromise ? use(conversationPromise) : null;

//   if (initialConversation && !initializedRef.current) {
//     initializedRef.current = true;
//     const formattedMessages = formatConversationMessages(initialConversation.messages);
//     if (formattedMessages.length > 0 && messages.length === 0) {
//       setMessages(dedupeMessages(formattedMessages));
//       setConversationId(initialConversationId);
//     }
//   }

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [messages, isSending]);

//   const updateConversationId = useCallback((newId) => {
//     setConversationId(newId);
//     setActiveConversationId(newId);
//   }, []);

//   const sendMessageCore = useCallback(async (text, currentConversationId, clearInput = false) => {
//     if (!text || isSending) return;

//     abortControllerRef.current = new AbortController();
//     setIsSending(true);

//     const userMessage = { id: `user-${Date.now()}`, type: 'user', content: text };
//     setMessages(prev => dedupeMessages([...prev, userMessage]));
//     if (clearInput) setInputValue('');

//     startTransition(async () => {
//       try {
//         const response = await sendMessage(text, currentConversationId, location, abortControllerRef.current.signal);
//         if (abortControllerRef.current?.signal.aborted) return;

//         if (response.isEmergency) setIsEmergency(true);

//         const assistantMessage = {
//           id: `assistant-${Date.now()}`,
//           type: response.response?.type === 'LOCATION_REQUIRED' ? 'location_request' : 'assistant',
//           content: response.response
//         };
//         setMessages(prev => dedupeMessages([...prev, assistantMessage]));

//         if (response.conversation_id) {
//           updateConversationId(response.conversation_id);
//         }
//       } catch (error) {
//         if (error.name === 'AbortError') return;
//         setMessages(prev => [...prev, { id: `error-${Date.now()}`, type: 'error', content: error.message }]);
//       } finally {
//         setIsSending(false);
//         abortControllerRef.current = null;
//       }
//     });
//   }, [isSending, location, updateConversationId]);

//   useEffect(() => {
//     if (topicMessage && topicMessage !== processedTopicRef.current) {
//       processedTopicRef.current = topicMessage;
//       sendMessageCore(topicMessage, null, false);
//     }
//   }, [topicMessage, sendMessageCore]);

//   const handleSendMessage = useCallback((messageText) => {
//     const text = messageText || inputValue.trim();
//     if (text) sendMessageCore(text, conversationId, true);
//   }, [inputValue, conversationId, sendMessageCore]);

//   const handleStopGeneration = useCallback(() => {
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//       abortControllerRef.current = null;
//       setIsSending(false);
//     }
//   }, []);

//   const handleKeyPress = useCallback((e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       handleSendMessage();
//     }
//   }, [handleSendMessage]);

//   const handleNewChat = useCallback(() => {
//     setMessages([]);
//     setConversationId(null);
//     setInputValue('');
//     setIsEmergency(false);
//     processedTopicRef.current = null;
//     initializedRef.current = false;
//     setActiveConversationId(null);
//   }, []);

//   const handleLocationAllowed = useCallback((coords) => {
//     setLocation(coords);
//     const lastUserMessage = [...messages].reverse().find(m => m.type === 'user');
//     if (lastUserMessage) handleSendMessage(lastUserMessage.content);
//   }, [messages, handleSendMessage]);

//   const handleInputChange = useCallback((e) => setInputValue(e.target.value), []);

//   return {
//     messages,
//     inputValue,
//     isSending,
//     isEmergency,
//     messagesEndRef,
//     inputRef,
//     handleSendMessage,
//     handleKeyPress,
//     handleNewChat,
//     handleLocationAllowed,
//     handleInputChange,
//     handleStopGeneration,
//   };
// }

"use client";

import {
  useState,
  useRef,
  useEffect,
  useTransition,
  useCallback,
  use,
  useLayoutEffect,
} from "react";
import { sendMessage, getConversationById } from "../utils/api";
import { setActiveConversationId } from "../services/chatStorage";

const conversationCache = new Map();

function getConversationPromise(id) {
  if (!id) return null;

  if (!conversationCache.has(id)) {
    conversationCache.set(id, getConversationById(id));
  }
  return conversationCache.get(id);
}

function formatConversationMessages(messages) {
  if (!messages) return [];

  return messages.map((msg, index) => {
    let assistantContent = msg.content;

    if (msg.role !== "user") {
      try {
        assistantContent =
          typeof msg.content === "string"
            ? JSON.parse(msg.content)
            : msg.content;
      } catch {
        assistantContent = msg.content;
      }
    }

    return {
      id: msg.id || `msg-${index}-${Date.now()}`,
      type: msg.role === "user" ? "user" : "assistant",
      content: msg.role === "user" ? msg.content : assistantContent,
    };
  });
}

function dedupeMessages(messages) {
  const seen = new Set();
  return messages.filter((msg) => {
    if (!msg.id) return true;
    if (seen.has(msg.id)) return false;
    seen.add(msg.id);
    return true;
  });
}

export function useChatSection({ initialConversationId, topicMessage }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [conversationId, setConversationId] = useState(
    initialConversationId ?? null,
  );

  const [, startTransition] = useTransition();
  const [isSending, setIsSending] = useState(false);
  const [isEmergency, setIsEmergency] = useState(false);
  const [location, setLocation] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const processedTopicRef = useRef(null);
  const abortControllerRef = useRef(null);

  const initializedForIdRef = useRef(null);

  const conversationPromise = getConversationPromise(initialConversationId);
  const initialConversation = conversationPromise
    ? use(conversationPromise)
    : null;

  useEffect(() => {
    if (!initialConversationId) {
      initializedForIdRef.current = null;
      return;
    }

    if (initializedForIdRef.current !== initialConversationId) {
      initializedForIdRef.current = null;
    }
  }, [initialConversationId]);

  useEffect(() => {
    if (!initialConversationId) return;
    if (!initialConversation) return;

    if (initializedForIdRef.current === initialConversationId) return;

    initializedForIdRef.current = initialConversationId;

    const formatted = formatConversationMessages(initialConversation.messages);
    setMessages(dedupeMessages(formatted));
    setConversationId(initialConversationId);
    setActiveConversationId(initialConversationId);
  }, [initialConversationId, initialConversation]);

  useLayoutEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const updateConversationId = useCallback((newId) => {
    setConversationId(newId);
    setActiveConversationId(newId);
  }, []);

  const sendMessageCore = useCallback(
    async (text, currentConversationId, clearInput = false) => {
      const clean = (text ?? "").trim();
      if (!clean || isSending) return;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      setIsSending(true);

      const userMessage = {
        id: `user-${Date.now()}`,
        type: "user",
        content: clean,
      };

      setMessages((prev) => dedupeMessages([...prev, userMessage]));
      if (clearInput) setInputValue("");

      startTransition(() => {
        (async () => {
          try {
            const response = await sendMessage(
              clean,
              currentConversationId,
              location,
              abortControllerRef.current?.signal,
            );

            if (abortControllerRef.current?.signal?.aborted) return;

            if (response?.isEmergency) setIsEmergency(true);

            const assistantMessage = {
              id: `assistant-${Date.now()}`,
              type:
                response?.response?.type === "LOCATION_REQUIRED"
                  ? "location_request"
                  : "assistant",
              content: response?.response ?? {
                type: "TEXT",
                text: "No response",
              },
            };

            setMessages((prev) => dedupeMessages([...prev, assistantMessage]));

            if (response?.conversation_id) {
              updateConversationId(response.conversation_id);
            }
          } catch (error) {
            if (error?.name === "AbortError") return;

            setMessages((prev) => [
              ...prev,
              {
                id: `error-${Date.now()}`,
                type: "error",
                content: error?.message ?? "Something went wrong",
              },
            ]);
          } finally {
            setIsSending(false);
            abortControllerRef.current = null;
          }
        })();
      });
    },
    [isSending, location, updateConversationId, startTransition],
  );

  useEffect(() => {
    if (!topicMessage) return;
    if (topicMessage === processedTopicRef.current) return;

    processedTopicRef.current = topicMessage;
    sendMessageCore(topicMessage, null, false);
  }, [topicMessage, sendMessageCore]);

  const handleSendMessage = useCallback(
    (messageText) => {
      const text = (messageText ?? inputValue).trim();
      if (!text) return;
      sendMessageCore(text, conversationId, true);
    },
    [inputValue, conversationId, sendMessageCore],
  );

  const handleStopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsSending(false);
    }
  }, []);

  const handleKeyPress = useCallback(
    (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    },
    [handleSendMessage],
  );

  const handleNewChat = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    setMessages([]);
    setConversationId(null);
    setInputValue("");
    setIsEmergency(false);
    setLocation(null);

    processedTopicRef.current = null;
    initializedForIdRef.current = null;

    setActiveConversationId(null);
  }, []);

  const handleLocationAllowed = useCallback(
    (coords) => {
      setLocation(coords);

      const lastUserMessage = [...messages]
        .reverse()
        .find((m) => m.type === "user");
      if (lastUserMessage) {
        sendMessageCore(lastUserMessage.content, conversationId, false);
      }
    },
    [messages, conversationId, sendMessageCore],
  );

  const handleInputChange = useCallback(
    (e) => setInputValue(e.target.value),
    [],
  );

  return {
    messages,
    inputValue,
    isSending,
    isEmergency,
    messagesEndRef,
    inputRef,
    handleSendMessage,
    handleKeyPress,
    handleNewChat,
    handleLocationAllowed,
    handleInputChange,
    handleStopGeneration,
  };
}
