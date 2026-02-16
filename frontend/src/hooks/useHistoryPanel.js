'use client';

import { useState, useMemo, useCallback, use } from 'react';
import { getConversations, deleteConversation } from '../utils/api';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function formatRelativeDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now - date) / MS_PER_DAY);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const conversationsCache = new Map();

export function getConversationsPromise() {
  if (!conversationsCache.has('all')) {
    conversationsCache.set('all', getConversations());
  }
  return conversationsCache.get('all');
}

export function invalidateConversationsCache() {
  conversationsCache.delete('all');
}

export function useHistoryPanel({ selectedConversationId, onSelectConversation }) {
  const [conversations, setConversations] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState({ open: false, conversationId: null });
  const [isDeleting, setIsDeleting] = useState(false);

  const initialData = use(getConversationsPromise());
  const currentConversations = conversations ?? initialData ?? [];

  const filteredConversations = useMemo(() =>
    currentConversations.filter(conv =>
      conv.title?.toLowerCase().includes(searchQuery.toLowerCase())
    ),
    [currentConversations, searchQuery]
  );

  const handleConversationClick = useCallback((conversation) => {
    onSelectConversation?.(conversation.id);
  }, [onSelectConversation]);

  const handleDeleteClick = useCallback((e, conversationId) => {
    e.stopPropagation();
    setDeleteConfirmation({ open: true, conversationId });
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    const { conversationId } = deleteConfirmation;
    if (!conversationId) return;

    setIsDeleting(true);
    try {
      await deleteConversation(conversationId);
      setConversations(prev => (prev ?? currentConversations).filter(c => c.id !== conversationId));
      invalidateConversationsCache();

      if (selectedConversationId === conversationId) {
        onSelectConversation?.(null);
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
    } finally {
      setIsDeleting(false);
      setDeleteConfirmation({ open: false, conversationId: null });
    }
  }, [deleteConfirmation, selectedConversationId, onSelectConversation, currentConversations]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteConfirmation({ open: false, conversationId: null });
  }, []);

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  const refreshConversations = useCallback(() => {
    invalidateConversationsCache();
  }, []);

  return {
    searchQuery,
    isLoading: false,
    filteredConversations,
    handleConversationClick,
    handleDeleteClick,
    handleDeleteConfirm,
    handleDeleteCancel,
    handleSearchChange,
    refreshConversations,
    deleteConfirmation,
    isDeleting,
  };
}
