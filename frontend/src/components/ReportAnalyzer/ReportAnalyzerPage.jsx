'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Box, Typography, Chip, Collapse, alpha } from '@mui/material';
import {
  ArrowBack,
  BiotechOutlined,
  Send,
  SmartToyOutlined,
  PersonOutlined,
  ExpandMore,
  ExpandLess,
  UploadFileOutlined,
  DescriptionOutlined,
} from '../../icons';
import { healthcareColors } from '../../theme';
import { analyzeReport, askFollowUpQuestion } from '../../services/reportApi';
import ReportUploader from './ReportUploader';
import ReportResult from './ReportResult';
import { renderAIResponse } from './ReportChatMessage';
import {
  PageContainer,
  Header,
  HeaderLeft,
  BackButton,
  HeaderIcon,
  UploadNewButton,
  MainContent,
  ReportSummarySection,
  SummaryHeader,
  SummaryTitle,
  SummaryContent,
  ChatSection,
  ChatContextBanner,
  MessagesArea,
  WelcomeMessage,
  MessageBubble,
  MessageAvatar,
  MessageContent,
  InputSection,
  InputWrapper,
  MessageInput,
  SendButton,
  TypingIndicator,
  TypingDot,
  UploadView,
  UploaderCard,
} from './ReportAnalyzerPage.styles';

export default function ReportAnalyzerPage({ onBack }) {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [reportContext, setReportContext] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [summaryExpanded, setSummaryExpanded] = useState(true);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (analysisResult && inputRef.current) {
      inputRef.current.focus();
    }
  }, [analysisResult]);

  const handleAnalyze = useCallback(async (file) => {
    setIsAnalyzing(true);
    setError(null);
    setUploadProgress(0);
    setMessages([]);

    try {
      const result = await analyzeReport(file, setUploadProgress);

      if (result.error) {
        setError(result.error);
      } else {
        setAnalysisResult(result);
        setReportContext({
          summary: result.summary,
          keyFindings: result.keyFindings,
          abnormalValues: result.abnormalValues,
          medicationsMentioned: result.medicationsMentioned,
          recommendations: result.recommendations,
        });
        setSummaryExpanded(true);
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze report. Please try again.');
    } finally {
      setIsAnalyzing(false);
      setUploadProgress(0);
    }
  }, []);

  const handleUploadAnother = useCallback(() => {
    setAnalysisResult(null);
    setReportContext(null);
    setError(null);
    setMessages([]);
    setSummaryExpanded(true);
  }, []);

  const handleSendMessage = useCallback(async () => {
    const question = inputValue.trim();
    if (!question || !reportContext || isTyping) return;

    const userMessage = {
      id: Date.now(),
      text: question,
      isUser: true,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await askFollowUpQuestion(question, reportContext);

      const aiMessage = {
        id: Date.now() + 1,
        text: response.answer || 'I apologize, but I could not generate a response. Please try again.',
        isUser: false,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error('Follow-up question error:', err);
      const errorMessage = {
        id: Date.now() + 1,
        text: err.message || 'Sorry, I encountered an error processing your question. Please try again.',
        isUser: false,
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  }, [inputValue, reportContext, isTyping]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  if (!analysisResult) {
    return (
      <PageContainer>
        <Header>
          <HeaderLeft>
            <BackButton onClick={onBack}>
              <ArrowBack sx={{ color: healthcareColors.primary.main }} />
            </BackButton>
            <HeaderIcon>
              <BiotechOutlined sx={{ fontSize: 22, color: healthcareColors.primary.main }} />
            </HeaderIcon>
            <Box>
              <Typography sx={{ fontSize: '1.1rem', fontWeight: 700, color: '#3D3A36' }}>
                Medical Report Analyzer
              </Typography>
              <Typography sx={{ fontSize: '0.8rem', color: '#7A746A' }}>
                Upload and understand your medical reports
              </Typography>
            </Box>
          </HeaderLeft>
        </Header>

        <UploadView>
          <UploaderCard>
            <ReportUploader
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              uploadProgress={uploadProgress}
              error={error}
              onClearError={() => setError(null)}
            />
          </UploaderCard>
        </UploadView>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Header>
        <HeaderLeft>
          <BackButton onClick={onBack}>
            <ArrowBack sx={{ color: healthcareColors.primary.main }} />
          </BackButton>
          <HeaderIcon>
            <BiotechOutlined sx={{ fontSize: 22, color: healthcareColors.primary.main }} />
          </HeaderIcon>
          <Box>
            <Typography sx={{ fontSize: '1.1rem', fontWeight: 700, color: '#3D3A36' }}>
              Medical Report Analyzer
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: '#7A746A' }}>
              Ask questions about your report
            </Typography>
          </Box>
        </HeaderLeft>

        <UploadNewButton
          startIcon={<UploadFileOutlined />}
          onClick={handleUploadAnother}
        >
          Upload New Report
        </UploadNewButton>
      </Header>

      <MainContent>
        <ReportSummarySection>
          <SummaryHeader onClick={() => setSummaryExpanded(!summaryExpanded)}>
            <SummaryTitle>
              <DescriptionOutlined sx={{ color: healthcareColors.primary.main, fontSize: 20 }} />
              <Typography sx={{ fontWeight: 600, color: '#3D3A36' }}>
                Report Summary
              </Typography>
              <Chip
                label={`${analysisResult.keyFindings?.length || 0} findings`}
                size="small"
                sx={{
                  backgroundColor: alpha(healthcareColors.primary.main, 0.1),
                  color: healthcareColors.primary.main,
                  fontWeight: 500,
                  fontSize: '0.75rem',
                }}
              />
            </SummaryTitle>
            {summaryExpanded ? <ExpandLess /> : <ExpandMore />}
          </SummaryHeader>

          <Collapse in={summaryExpanded}>
            <SummaryContent>
              <ReportResult result={analysisResult} compact />
            </SummaryContent>
          </Collapse>
        </ReportSummarySection>

        <ChatSection>
          <ChatContextBanner>
            <SmartToyOutlined sx={{ fontSize: 18, color: healthcareColors.primary.main }} />
            <Typography sx={{ fontSize: '0.85rem', color: '#5D574E' }}>
              AI Assistant is ready to answer questions about your uploaded report
            </Typography>
          </ChatContextBanner>

          <MessagesArea>
            {messages.length === 0 ? (
              <WelcomeMessage>
                <SmartToyOutlined sx={{ fontSize: 48, color: '#D4C4A8', mb: 2 }} />
                <Typography sx={{ fontWeight: 600, color: '#5D574E', mb: 1 }}>
                  Ask anything about your report
                </Typography>
                <Typography sx={{ fontSize: '0.9rem', maxWidth: 400, mx: 'auto' }}>
                  "What does my hemoglobin level mean?" • "Explain in Hinglish" • "What should I ask my doctor?"
                </Typography>
              </WelcomeMessage>
            ) : (
              <>
                {messages.map((message) => (
                  <MessageBubble key={message.id} isUser={message.isUser}>
                    <MessageAvatar isUser={message.isUser}>
                      {message.isUser ? (
                        <PersonOutlined sx={{ fontSize: 20, color: healthcareColors.primary.main }} />
                      ) : (
                        <SmartToyOutlined sx={{ fontSize: 20, color: healthcareColors.primary.main }} />
                      )}
                    </MessageAvatar>
                    <MessageContent isUser={message.isUser}>
                      {message.isUser ? (
                        message.text
                      ) : (
                        renderAIResponse(message.text)
                      )}
                    </MessageContent>
                  </MessageBubble>
                ))}

                {isTyping && (
                  <MessageBubble isUser={false}>
                    <MessageAvatar isUser={false}>
                      <SmartToyOutlined sx={{ fontSize: 20, color: healthcareColors.primary.main }} />
                    </MessageAvatar>
                    <TypingIndicator>
                      <TypingDot delay="0s" />
                      <TypingDot delay="0.2s" />
                      <TypingDot delay="0.4s" />
                    </TypingIndicator>
                  </MessageBubble>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </MessagesArea>

          <InputSection>
            <InputWrapper>
              <MessageInput
                inputRef={inputRef}
                fullWidth
                multiline
                maxRows={4}
                placeholder="Ask about your report..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isTyping}
              />
              <SendButton
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
              >
                <Send sx={{ fontSize: 20 }} />
              </SendButton>
            </InputWrapper>
          </InputSection>
        </ChatSection>
      </MainContent>
    </PageContainer>
  );
}
