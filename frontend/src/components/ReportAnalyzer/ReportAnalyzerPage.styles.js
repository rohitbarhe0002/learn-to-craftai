import { Box, IconButton, Button, Paper, TextField, styled, alpha } from '@mui/material';
import { healthcareColors } from '../../theme';

export const PageContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  width: '100%',
  backgroundColor: '#F8F6F3',
  overflow: 'hidden',
});

export const Header = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '12px 24px',
  backgroundColor: '#FFFFFF',
  borderBottom: '1px solid #E8E3DB',
  flexShrink: 0,
});

export const HeaderLeft = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 16,
});

export const BackButton = styled(IconButton)({
  backgroundColor: alpha(healthcareColors.primary.main, 0.08),
  '&:hover': {
    backgroundColor: alpha(healthcareColors.primary.main, 0.15),
  },
});

export const HeaderIcon = styled(Box)({
  width: 40,
  height: 40,
  borderRadius: 10,
  backgroundColor: alpha(healthcareColors.primary.main, 0.12),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

export const UploadNewButton = styled(Button)({
  borderRadius: 10,
  textTransform: 'none',
  fontWeight: 600,
  padding: '8px 16px',
  backgroundColor: alpha(healthcareColors.primary.main, 0.1),
  color: healthcareColors.primary.main,
  '&:hover': {
    backgroundColor: alpha(healthcareColors.primary.main, 0.18),
  },
});

export const MainContent = styled(Box)({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  maxWidth: 1000,
  width: '100%',
  margin: '0 auto',
});

export const ReportSummarySection = styled(Box)({
  backgroundColor: '#FFFFFF',
  borderBottom: '1px solid #E8E3DB',
  flexShrink: 0,
});

export const SummaryHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '12px 24px',
  cursor: 'pointer',
  '&:hover': {
    backgroundColor: alpha(healthcareColors.primary.main, 0.02),
  },
});

export const SummaryTitle = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
});

export const SummaryContent = styled(Box)({
  padding: '0 24px 16px',
  maxHeight: 300,
  overflowY: 'auto',
  '&::-webkit-scrollbar': {
    width: 4,
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: '#D4C4A8',
    borderRadius: 2,
  },
});

export const ChatSection = styled(Box)({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  backgroundColor: '#FAF8F5',
});

export const ChatContextBanner = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: '10px 24px',
  backgroundColor: alpha(healthcareColors.primary.main, 0.06),
  borderBottom: '1px solid #E8E3DB',
});

export const MessagesArea = styled(Box)({
  flex: 1,
  overflowY: 'auto',
  padding: '20px 24px',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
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
});

export const WelcomeMessage = styled(Box)({
  textAlign: 'center',
  padding: '40px 20px',
  color: '#7A746A',
});

export const MessageBubble = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isUser',
})(({ isUser }) => ({
  display: 'flex',
  gap: 12,
  alignItems: 'flex-start',
  flexDirection: isUser ? 'row-reverse' : 'row',
}));

export const MessageAvatar = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isUser',
})(({ isUser }) => ({
  width: 36,
  height: 36,
  borderRadius: 10,
  backgroundColor: isUser
    ? alpha(healthcareColors.primary.main, 0.15)
    : alpha(healthcareColors.primary.main, 0.1),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
}));

export const MessageContent = styled(Paper, {
  shouldForwardProp: (prop) => prop !== 'isUser',
})(({ isUser }) => ({
  padding: isUser ? '12px 16px' : '16px 20px',
  borderRadius: 16,
  maxWidth: isUser ? '75%' : '85%',
  backgroundColor: isUser ? healthcareColors.primary.main : '#FFFFFF',
  color: isUser ? '#FFFFFF' : '#4A4540',
  boxShadow: isUser ? 'none' : '0 2px 12px rgba(0,0,0,0.06)',
  border: isUser ? 'none' : '1px solid #E8E3DB',
  lineHeight: 1.7,
  '& p': {
    margin: '0 0 12px 0',
    '&:last-child': {
      marginBottom: 0,
    },
  },
  '& strong': {
    color: isUser ? '#FFFFFF' : '#3D3A36',
    fontWeight: 600,
  },
  '& ul, & ol': {
    margin: '8px 0 12px 0',
    paddingLeft: 20,
  },
  '& li': {
    marginBottom: 8,
    paddingLeft: 4,
    position: 'relative',
    '&::marker': {
      color: healthcareColors.primary.main,
    },
  },
  '& em': {
    fontStyle: 'italic',
    color: isUser ? '#FFFFFF' : '#5D574E',
  },
}));

export const AIResponseSection = styled(Box)({
  '& .response-intro': {
    marginBottom: 16,
    fontSize: '0.95rem',
    lineHeight: 1.7,
  },
  '& .response-section': {
    backgroundColor: '#F8F6F3',
    borderRadius: 12,
    padding: '14px 16px',
    marginBottom: 12,
    border: '1px solid #E8E3DB',
    '&:last-child': {
      marginBottom: 0,
    },
  },
  '& .section-title': {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontWeight: 600,
    color: '#3D3A36',
    fontSize: '0.95rem',
    marginBottom: 10,
  },
  '& .section-number': {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: alpha(healthcareColors.primary.main, 0.15),
    color: healthcareColors.primary.main,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.8rem',
    fontWeight: 700,
    flexShrink: 0,
  },
  '& .section-content': {
    color: '#5D574E',
    fontSize: '0.9rem',
    lineHeight: 1.7,
    paddingLeft: 32,
  },
  '& .disclaimer': {
    marginTop: 16,
    padding: '12px 14px',
    backgroundColor: alpha('#F59E0B', 0.08),
    borderRadius: 10,
    border: '1px solid #FDE68A',
    fontSize: '0.85rem',
    color: '#92400E',
    lineHeight: 1.6,
  },
});

export const InputSection = styled(Box)({
  padding: '16px 24px 20px',
  backgroundColor: '#FFFFFF',
  borderTop: '1px solid #E8E3DB',
  flexShrink: 0,
});

export const InputWrapper = styled(Paper)({
  display: 'flex',
  alignItems: 'flex-end',
  padding: '8px 16px',
  borderRadius: 20,
  backgroundColor: '#F8F6F2',
  border: '1px solid #E8E3DB',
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
        color: '#8B8579',
        opacity: 1,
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
    backgroundColor: '#D0C5B4',
    color: '#9A9A9A',
  },
});

export const TypingIndicator = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  padding: '12px 16px',
  backgroundColor: '#FFFFFF',
  borderRadius: 16,
  border: '1px solid #E8E3DB',
  width: 'fit-content',
});

export const TypingDot = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'delay',
})(({ delay }) => ({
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

export const UploadView = styled(Box)({
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 24,
});

export const UploaderCard = styled(Box)({
  maxWidth: 550,
  width: '100%',
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
  overflow: 'hidden',
});
