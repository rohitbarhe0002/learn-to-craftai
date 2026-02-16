import { Box, IconButton, TextField, Paper, styled, alpha } from '@mui/material';
import { healthcareColors } from '../../theme';

export const CHAT_COLORS = {
  background: '#FAF8F4',
  headerBg: '#FFFFFF',
  inputBg: '#F8F6F2',
  border: '#E8E4DC',
  buttonBg: '#F5F0E8',
  buttonHoverBg: '#EBE6DC',
  textPrimary: '#2D2D2D',
  textSecondary: '#6B6B6B',
  textMuted: '#9A9A9A',
  typingBg: '#F0ECE3',
};

const scrollbarStyles = {
  '&::-webkit-scrollbar': {
    width: 6,
  },
  '&::-webkit-scrollbar-track': {
    background: 'transparent',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: '#D4C4A8',
    borderRadius: 3,
  },
};

export const ChatContainer = styled(Box)({
  flex: 1,
  height: '100vh',
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: CHAT_COLORS.background,
  overflow: 'hidden',
});

export const ChatHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '16px 24px',
  borderBottom: `1px solid ${CHAT_COLORS.border}`,
  backgroundColor: CHAT_COLORS.headerBg,
});

export const HeaderTitle = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 12,
});

export const AssistantAvatar = styled(Box)({
  width: 40,
  height: 40,
  borderRadius: 12,
  background: 'linear-gradient(135deg, #7D8B6F 0%, #6B7B5F 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#FFFFFF',
  fontWeight: 600,
  fontSize: '0.9rem',
});

export const HeaderActions = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
});

export const ActionButton = styled(IconButton)({
  width: 40,
  height: 40,
  borderRadius: 10,
  backgroundColor: CHAT_COLORS.buttonBg,
  color: CHAT_COLORS.textSecondary,
  '&:hover': {
    backgroundColor: CHAT_COLORS.buttonHoverBg,
    color: healthcareColors.primary.main,
  },
});

export const MessagesContainer = styled(Box)({
  flex: 1,
  overflow: 'auto',
  padding: '24px',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  ...scrollbarStyles,
});

export const EmptyState = styled(Box)({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  padding: 40,
});

export const EmptyIcon = styled(Box)({
  width: 80,
  height: 80,
  borderRadius: 20,
  background: 'linear-gradient(135deg, #7D8B6F 0%, #6B7B5F 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 24,
  color: '#FFFFFF',
  fontSize: '2rem',
});

export const InputContainer = styled(Box)({
  padding: '16px 24px 24px',
  backgroundColor: CHAT_COLORS.headerBg,
  borderTop: `1px solid ${CHAT_COLORS.border}`,
});

export const InputWrapper = styled(Paper)({
  display: 'flex',
  alignItems: 'flex-end',
  padding: '8px 16px',
  borderRadius: 24,
  backgroundColor: CHAT_COLORS.inputBg,
  border: `1px solid ${CHAT_COLORS.border}`,
  boxShadow: 'none',
  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  '&:focus-within': {
    borderColor: healthcareColors.primary.main,
    boxShadow: `0 0 0 3px ${alpha(healthcareColors.primary.main, 0.1)}`,
  },
});

export const MessageInput = styled(TextField)({
  flex: 1,
  '& .MuiOutlinedInput-root': {
    padding: 0,
    '& fieldset': {
      border: 'none',
    },
    '& textarea': {
      padding: '8px 0',
      fontSize: '0.95rem',
      lineHeight: 1.5,
      '&::placeholder': {
        color: '#000000',
        opacity: 0.7,
      },
    },
  },
});

export const SendButton = styled(IconButton)({
  width: 40,
  height: 40,
  borderRadius: 12,
  backgroundColor: healthcareColors.primary.main,
  color: '#FFFFFF',
  marginLeft: 8,
  '&:hover': {
    backgroundColor: healthcareColors.primary.dark,
  },
  '&.Mui-disabled': {
    backgroundColor: CHAT_COLORS.border,
    color: CHAT_COLORS.textMuted,
  },
});

export const StopButton = styled(IconButton)({
  width: 40,
  height: 40,
  borderRadius: 12,
  backgroundColor: '#EF4444',
  color: '#FFFFFF',
  marginLeft: 8,
  '&:hover': {
    backgroundColor: '#DC2626',
  },
});

export const VoiceButton = styled(IconButton)({
  width: 36,
  height: 36,
  color: CHAT_COLORS.textMuted,
  '&:hover': {
    color: healthcareColors.primary.main,
    backgroundColor: 'transparent',
  },
});

export const TypingIndicator = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '12px 16px',
  backgroundColor: CHAT_COLORS.typingBg,
  borderRadius: 16,
  alignSelf: 'flex-start',
  maxWidth: 100,
});

export const TypingDot = styled(Box)(({ delay }) => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  backgroundColor: healthcareColors.primary.main,
  animation: 'typing 1.4s infinite ease-in-out',
  animationDelay: delay,
  '@keyframes typing': {
    '0%, 60%, 100%': {
      transform: 'translateY(0)',
      opacity: 0.4,
    },
    '30%': {
      transform: 'translateY(-8px)',
      opacity: 1,
    },
  },
}));
