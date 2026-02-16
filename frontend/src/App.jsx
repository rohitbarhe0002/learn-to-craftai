'use client';

import { useState, useCallback, lazy, Suspense } from 'react';
import { ThemeProvider, CssBaseline, Box, styled, CircularProgress } from '@mui/material';
import theme from './theme';
import IconSidebar from './components/IconSidebar';
import TopicsPanel from './components/TopicsPanel';
import HistoryPanel from './components/HistoryPanel';
import ResizablePanel from './components/shared/ResizablePanel';
import ChatSection from './components/ChatSection';
import { useApp } from './hooks/useApp';
import { UserDetailsProvider } from './context';

const ReportAnalyzerPage = lazy(() => import('./components/ReportAnalyzer/ReportAnalyzerPage'));
const SettingsModal = lazy(() => import('./components/SettingsModal'));

const AppContainer = styled(Box)({
  display: 'flex',
  height: '100vh',
  width: '100vw',
  overflow: 'hidden',
  backgroundColor: '#F5F0E8',
});

const LoadingFallback = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
    <CircularProgress size={32} sx={{ color: '#6B8F71' }} />
  </Box>
);

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  const {
    activeNav,
    selectedTopicId,
    selectedConversationId,
    pendingMessage,
    chatKey,
    handleNavChange,
    handleTopicSelect,
    handleTopicMessage,
    handleSelectConversation,
  } = useApp();

  const handleSettingsClick = useCallback(() => {
    setSettingsOpen(true);
  }, []);

  const handleBackFromReportAnalyzer = () => {
    handleNavChange('topics');
  };

  if (activeNav === 'report_analyzer') {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <UserDetailsProvider>
          <AppContainer>
            <IconSidebar
              activeNav={activeNav}
              onNavChange={handleNavChange}
              onSettingsClick={handleSettingsClick}
            />
            <Suspense fallback={<LoadingFallback />}>
              <ReportAnalyzerPage onBack={handleBackFromReportAnalyzer} />
            </Suspense>
          </AppContainer>
          <Suspense fallback={null}>
            <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
          </Suspense>
        </UserDetailsProvider>
      </ThemeProvider>
    );
  }

  const renderPanel = () => {
    switch (activeNav) {
      case 'history':
        return (
          <HistoryPanel
            selectedConversationId={selectedConversationId}
            onSelectConversation={handleSelectConversation}
          />
        );
      case 'topics':
      default:
        return (
          <TopicsPanel
            selectedTopic={selectedTopicId}
            onTopicSelect={handleTopicSelect}
            onTopicMessage={handleTopicMessage}
          />
        );
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <UserDetailsProvider>
        <AppContainer>
          <IconSidebar
            activeNav={activeNav}
            onNavChange={handleNavChange}
            onSettingsClick={handleSettingsClick}
          />
          <ResizablePanel>
            {renderPanel()}
          </ResizablePanel>
          <ChatSection
            key={chatKey}
            initialConversationId={selectedConversationId}
            topicMessage={pendingMessage}
            onOpenSettings={handleSettingsClick}
          />
        </AppContainer>
        <Suspense fallback={null}>
          <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </Suspense>
      </UserDetailsProvider>
    </ThemeProvider>
  );
}
