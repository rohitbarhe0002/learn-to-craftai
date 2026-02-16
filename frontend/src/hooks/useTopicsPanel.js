'use client';

import { useState, useMemo, useCallback } from 'react';
import { HEALTH_TOPICS } from '../components/TopicsPanel/TopicsPanel.constants';

export function useTopicsPanel({ onTopicSelect, onTopicMessage }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTopics = useMemo(() =>
    HEALTH_TOPICS.filter(topic =>
      topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.description.toLowerCase().includes(searchQuery.toLowerCase())
    ),
    [searchQuery]
  );

  const handleTopicClick = useCallback((topic) => {
    onTopicSelect?.(topic);
    onTopicMessage?.(`Tell me about ${topic.name.toLowerCase()}`);
  }, [onTopicSelect, onTopicMessage]);

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  return {
    searchQuery,
    filteredTopics,
    handleTopicClick,
    handleSearchChange,
  };
}
