'use client';

import { Suspense } from 'react';
import { Typography, CircularProgress, Box, keyframes } from '@mui/material';
import { Search, Add, Send, Stop, MicNone } from '../../icons';
import { healthcareColors } from '../../theme';
import { useChatSection } from '../../hooks/useChatSection';
import ChatMessage from '../ChatMessage';
import {
    ChatContainer,
    ChatHeader,
    HeaderTitle,
    AssistantAvatar,
    HeaderActions,
    ActionButton,
    MessagesContainer,
    EmptyState,
    EmptyIcon,
    InputContainer,
    InputWrapper,
    MessageInput,
    SendButton,
    StopButton,
    VoiceButton,
    TypingIndicator,
    TypingDot,
    CHAT_COLORS,
} from './ChatSection.styles';

const emergencyPulse = keyframes`
  0%, 100% {
    box-shadow: inset 0 0 0 3px #EF4444;
  }
  50% {
    box-shadow: inset 0 0 0 3px #FCA5A5;
  }
`;

function ChatSectionContent({ initialConversationId, topicMessage, onOpenSettings }) {
    const {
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
    } = useChatSection({ initialConversationId, topicMessage });

    return (
        <ChatContainer
            sx={isEmergency ? {
                animation: `${emergencyPulse} 1.5s ease-in-out infinite`,
                backgroundColor: '#FEF8F8',
            } : {}}
        >
            <ChatHeader sx={isEmergency ? { backgroundColor: '#FEF2F2', borderBottom: '2px solid #EF4444' } : {}}>
                <HeaderTitle>
                    <AssistantAvatar sx={isEmergency ? { background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' } : {}}>
                        {isEmergency ? '🚨' : 'AI'}
                    </AssistantAvatar>
                    <Box>
                        <Typography sx={{ fontWeight: 600, fontSize: '1rem', color: isEmergency ? '#DC2626' : CHAT_COLORS.textPrimary }}>
                            {isEmergency ? 'Emergency Detected' : 'Dr. Sahab'}
                        </Typography>
                        <Typography sx={{ fontSize: '0.75rem', color: isEmergency ? '#EF4444' : CHAT_COLORS.textMuted }}>
                            {isEmergency ? 'Please contact emergency services' : 'Always here to help'}
                        </Typography>
                    </Box>
                </HeaderTitle>
                <HeaderActions>
                    <ActionButton size="small" aria-label="Search">
                        <Search sx={{ fontSize: 20 }} />
                    </ActionButton>
                    <ActionButton size="small" onClick={handleNewChat} aria-label="New chat">
                        <Add sx={{ fontSize: 20 }} />
                    </ActionButton>
                </HeaderActions>
            </ChatHeader>

            <MessagesContainer>
                {messages.length === 0 ? (
                    <EmptyState>
                        <EmptyIcon>H+</EmptyIcon>
                        <Typography sx={{ fontSize: '1.25rem', fontWeight: 600, color: CHAT_COLORS.textPrimary, mb: 1 }}>
                            How can I help you today?
                        </Typography>
                        <Typography sx={{ fontSize: '0.9rem', color: CHAT_COLORS.textSecondary, maxWidth: 400 }}>
                            Ask me about any health condition, symptoms, or wellness topics.
                            I'm here to provide helpful information.
                        </Typography>
                    </EmptyState>
                ) : (
                    <>
                        {messages.map((message, index) => (
                            <ChatMessage
                                key={index}
                                type={message.type}
                                content={message.content}
                                allMessages={messages}
                                onLocationAllowed={handleLocationAllowed}
                                onOpenSettings={onOpenSettings}
                                onSendMessage={handleSendMessage}
                            />
                        ))}
                        {isSending && (
                            <TypingIndicator>
                                <TypingDot delay="0s" />
                                <TypingDot delay="0.2s" />
                                <TypingDot delay="0.4s" />
                            </TypingIndicator>
                        )}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </MessagesContainer>

            <InputContainer>
                <InputWrapper>
                    <MessageInput
                        ref={inputRef}
                        fullWidth
                        multiline
                        maxRows={4}
                        placeholder="Message AI Health Assistant..."
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyPress={handleKeyPress}
                        disabled={isSending}
                    />
                    <VoiceButton size="small" aria-label="Voice input" disabled={isSending}>
                        <MicNone sx={{ fontSize: 22 }} />
                    </VoiceButton>
                    {isSending ? (
                        <StopButton
                            size="small"
                            onClick={handleStopGeneration}
                            aria-label="Stop generation"
                        >
                            <Stop sx={{ fontSize: 18 }} />
                        </StopButton>
                    ) : (
                        <SendButton
                            size="small"
                            onClick={() => handleSendMessage()}
                            disabled={!inputValue.trim()}
                            aria-label="Send message"
                        >
                            <Send sx={{ fontSize: 18 }} />
                        </SendButton>
                    )}
                </InputWrapper>
            </InputContainer>
        </ChatContainer>
    );
}

function ChatSectionLoading() {
    return (
        <ChatContainer>
            <ChatHeader>
                <HeaderTitle>
                    <AssistantAvatar>AI</AssistantAvatar>
                    <Box>
                        <Typography sx={{ fontWeight: 600, fontSize: '1rem', color: CHAT_COLORS.textPrimary }}>
                            Dr. Sahab
                        </Typography>
                        <Typography sx={{ fontSize: '0.75rem', color: CHAT_COLORS.textMuted }}>
                            Always here to help
                        </Typography>
                    </Box>
                </HeaderTitle>
            </ChatHeader>
            <MessagesContainer>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                    <CircularProgress size={32} sx={{ color: healthcareColors.primary.main }} />
                </Box>
            </MessagesContainer>
        </ChatContainer>
    );
}

function ChatSection({ initialConversationId, topicMessage, onOpenSettings }) {
    return (
        <Suspense fallback={<ChatSectionLoading />}>
            <ChatSectionContent
                initialConversationId={initialConversationId}
                topicMessage={topicMessage}
                onOpenSettings={onOpenSettings}
            />
        </Suspense>
    );
}

export default ChatSection;
