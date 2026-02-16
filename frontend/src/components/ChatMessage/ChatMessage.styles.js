import { Box, Typography, Button, Card, List, ListItem, Link, styled, alpha } from '@mui/material';
import { healthcareColors } from '../../theme';

// ============ CORE MESSAGE BUBBLES ============

export const MessageWrapper = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isUser',
})(({ isUser }) => ({
  display: 'flex',
  justifyContent: isUser ? 'flex-end' : 'flex-start',
  marginBottom: 8,
}));

export const UserBubble = styled(Box)({
  maxWidth: '70%',
  padding: '14px 18px',
  borderRadius: '20px 20px 4px 20px',
  backgroundColor: healthcareColors.primary.main,
  color: '#FFFFFF',
  fontSize: '0.95rem',
  lineHeight: 1.5,
  boxShadow: '0 2px 8px rgba(107, 123, 95, 0.2)',
});

export const AssistantBubble = styled(Box)({
  maxWidth: '85%',
  padding: '16px 20px',
  borderRadius: '20px 20px 20px 4px',
  backgroundColor: '#FFFFFF',
  color: '#2D2D2D',
  fontSize: '0.95rem',
  lineHeight: 1.6,
  boxShadow: '0 2px 12px rgba(0, 0, 0, 0.04)',
  border: '1px solid #E8E4DC',
});

// ============ EMERGENCY STYLES ============

export const EmergencyBubble = styled(AssistantBubble)({
  maxWidth: '90%',
  backgroundColor: '#FEF2F2',
  border: '2px solid #EF4444',
  padding: 20,
});

export const EmergencyHeader = styled(Box)({
  backgroundColor: '#DC2626',
  color: '#fff',
  padding: '12px 16px',
  borderRadius: 8,
  marginBottom: 16,
  textAlign: 'center',
});

export const EmergencyHeaderText = styled(Typography)({
  fontWeight: 700,
  fontSize: '1.1rem',
});

export const EmergencyMessage = styled(Typography)({
  marginBottom: 16,
  fontSize: '0.95rem',
  color: '#4A4540',
});

export const DoNowList = styled(List)({
  padding: 0,
});

export const DoNowItem = styled(ListItem)({
  padding: '4px 0',
});

export const DoNowText = styled(Typography)({
  fontSize: '0.9rem',
  fontWeight: 500,
  color: '#7F1D1D',
});

export const AvoidBox = styled(Box)({
  marginBottom: 16,
  padding: 12,
  backgroundColor: '#FEE2E2',
  borderRadius: 8,
});

export const AvoidLabel = styled(Typography)({
  fontWeight: 600,
  fontSize: '0.85rem',
  color: '#991B1B',
  marginBottom: 4,
});

export const AvoidText = styled(Typography)({
  fontSize: '0.85rem',
  color: '#7F1D1D',
});

export const EmergencyButtonsRow = styled(Box)({
  display: 'flex',
  gap: 8,
  marginBottom: 16,
});

export const EmergencyButton = styled(Button)({
  flex: 1,
  backgroundColor: '#DC2626',
  fontWeight: 700,
  borderRadius: 10,
  textTransform: 'none',
  '&:hover': {
    backgroundColor: '#B91C1C',
  },
});

export const SavedContactsSection = styled(Box)({
  marginTop: 16,
  paddingTop: 16,
  borderTop: '1px solid #FECACA',
});

export const SavedContactsTitle = styled(Typography)({
  fontSize: '0.85rem',
  fontWeight: 600,
  color: '#7F1D1D',
  marginBottom: 12,
  display: 'flex',
  alignItems: 'center',
  gap: 4,
});

export const SavedContactCard = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: '#FFFFFF',
  borderRadius: 10,
  padding: '10px 14px',
  border: '1px solid #E8E4DC',
  marginBottom: 8,
});

export const SavedContactInfo = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
});

export const SavedContactIcon = styled(Box)(({ bgcolor }) => ({
  width: 36,
  height: 36,
  borderRadius: 8,
  backgroundColor: bgcolor || alpha('#7D8B6F', 0.1),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

export const SavedContactName = styled(Typography)({
  fontWeight: 600,
  color: '#4A4540',
  fontSize: '0.9rem',
});

export const SavedContactPhone = styled(Typography)({
  color: '#6B6B6B',
  fontSize: '0.8rem',
});

export const SavedCallButton = styled(Button)(({ bgcolor }) => ({
  minWidth: 'auto',
  padding: '6px 14px',
  borderRadius: 8,
  backgroundColor: bgcolor || '#7D8B6F',
  color: '#FFFFFF',
  fontWeight: 600,
  fontSize: '0.85rem',
  textTransform: 'none',
  '&:hover': {
    backgroundColor: bgcolor ? alpha(bgcolor, 0.85) : '#5D6B4F',
  },
}));

export const NoContactsBox = styled(Box)({
  backgroundColor: '#FFF',
  borderRadius: 8,
  padding: 16,
  textAlign: 'center',
  border: '1px dashed #FECACA',
});

export const NoContactsText = styled(Typography)({
  fontSize: '0.85rem',
  color: '#7F1D1D',
  marginBottom: 8,
});

export const AddSettingsLink = styled(Link)({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  fontSize: '0.8rem',
  color: '#7D8B6F',
  textDecoration: 'none',
  cursor: 'pointer',
  '&:hover': {
    textDecoration: 'underline',
  },
});

export const EmergencyDisclaimer = styled(Typography)({
  fontSize: '0.75rem',
  color: '#991B1B',
  fontStyle: 'italic',
  textAlign: 'center',
  marginTop: 16,
});

// ============ INFO CARD STYLES ============

export const InfoCard = styled(Card)({
  marginTop: 12,
  borderRadius: 16,
  border: '1px solid #E8E4DC',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
  overflow: 'hidden',
});

export const CardHeader = styled(Box)(({ color }) => ({
  padding: '12px 16px',
  backgroundColor: alpha(color || healthcareColors.primary.main, 0.08),
  borderBottom: `1px solid ${alpha(color || healthcareColors.primary.main, 0.1)}`,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
}));

export const CardHeaderText = styled(Typography)({
  fontWeight: 600,
  fontSize: '0.9rem',
});

export const CardContentItem = styled(Box)({
  paddingTop: 8,
  paddingBottom: 8,
  '&:not(:last-child)': {
    borderBottom: '1px solid #E8E4DC',
  },
});

export const CardItemTitle = styled(Typography)({
  fontWeight: 500,
  fontSize: '0.9rem',
});

export const CardItemSubtext = styled(Typography)({
  fontSize: '0.8rem',
  color: '#6B6B6B',
  marginTop: 4,
});

export const CardItemPrecaution = styled(Typography)({
  fontSize: '0.75rem',
  color: '#9A9A9A',
  marginTop: 4,
});

// ============ SECTION STYLES ============

export const SectionTitle = styled(Typography)({
  fontSize: '0.85rem',
  fontWeight: 600,
  color: '#2D2D2D',
  marginBottom: 8,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
});

export const SectionContent = styled(Typography)({
  fontSize: '0.95rem',
  marginBottom: 16,
  lineHeight: 1.6,
});

export const DisclaimerText = styled(Typography)({
  fontSize: '0.75rem',
  color: '#9A9A9A',
  marginTop: 16,
  fontStyle: 'italic',
});

// ============ WARNING BOX ============

const SEVERITY_COLORS = {
  error: { bg: '#FEF2F2', border: '#FCA5A5', icon: '#EF4444' },
  warning: { bg: '#FFFBEB', border: '#FCD34D', icon: '#F59E0B' },
  info: { bg: '#EFF6FF', border: '#93C5FD', icon: '#3B82F6' },
};

export const WarningBox = styled(Box)(({ severity }) => {
  const c = SEVERITY_COLORS[severity] || SEVERITY_COLORS.warning;
  return {
    padding: '12px 16px',
    borderRadius: 12,
    backgroundColor: c.bg,
    border: `1px solid ${c.border}`,
    marginTop: 12,
    '& .warning-icon': { color: c.icon },
  };
});

export const WarningText = styled(Typography)(({ severity }) => ({
  fontSize: '0.85rem',
  color: severity === 'error' ? '#991B1B' : '#92400E',
}));

// ============ QUESTION CARD ============

export const QuestionCard = styled(Box)({
  backgroundColor: '#F8F6F2',
  borderRadius: 12,
  padding: 16,
  marginTop: 12,
});

export const QuestionItem = styled(Box)({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  padding: '8px 0',
  '&:not(:last-child)': {
    borderBottom: '1px solid #E8E4DC',
  },
});

export const QuestionNumber = styled(Box)({
  width: 24,
  height: 24,
  borderRadius: 8,
  backgroundColor: healthcareColors.primary.main,
  color: '#FFFFFF',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.75rem',
  fontWeight: 600,
  flexShrink: 0,
});

export const QuestionText = styled(Typography)({
  fontSize: '0.9rem',
  color: '#2D2D2D',
});

export const OptionalQuestionText = styled(Typography)({
  fontSize: '0.85rem',
  color: '#6B6B6B',
});

export const NoteText = styled(Typography)({
  fontSize: '0.8rem',
  color: '#6B6B6B',
  marginTop: 12,
  fontStyle: 'italic',
});

// ============ HEALTHCARE LIST ============

export const HealthcareListItem = styled(ListItem)({
  padding: '12px 0',
  flexDirection: 'column',
  alignItems: 'flex-start',
  borderBottom: '1px solid #E8E4DC',
});

export const HealthcareItemName = styled(Typography)({
  fontWeight: 600,
  fontSize: '0.95rem',
  color: '#2D2D2D',
});

export const HealthcareItemArea = styled(Typography)({
  fontSize: '0.8rem',
  color: '#6B6B6B',
  marginTop: 4,
  display: 'flex',
  alignItems: 'center',
});

export const HealthcareItemDesc = styled(Typography)({
  fontSize: '0.8rem',
  color: '#6B6B6B',
  marginTop: 4,
});

export const NextStepsBox = styled(Box)({
  marginTop: 16,
  padding: 12,
  backgroundColor: '#FFF8E1',
  borderRadius: 8,
});

export const NextStepsTitle = styled(Typography)({
  fontWeight: 500,
  fontSize: '0.85rem',
  marginBottom: 8,
  color: '#F57C00',
});

export const NextStepText = styled(Typography)({
  fontSize: '0.8rem',
  color: '#795548',
  paddingTop: 2,
  paddingBottom: 2,
});

// ============ DISEASE INFO ============

export const DiseaseTitle = styled(Typography)({
  fontWeight: 600,
  fontSize: '1.1rem',
  marginBottom: 8,
  color: healthcareColors.primary.main,
});

export const DiseaseDescription = styled(Typography)({
  marginBottom: 16,
  lineHeight: 1.6,
});

export const CauseItem = styled(Typography)({
  fontSize: '0.9rem',
  paddingTop: 2,
  paddingBottom: 2,
});

export const MedicineItem = styled(Typography)({
  fontSize: '0.9rem',
  paddingTop: 4,
  paddingBottom: 4,
});

// ============ ACTION BUTTON ============

export const ActionButton = styled(Button)({
  marginTop: 12,
  borderRadius: 10,
  textTransform: 'none',
  fontWeight: 500,
});

// ============ ERROR MESSAGE ============

export const ErrorContent = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  color: '#EF4444',
});

export const ErrorText = styled(Typography)({
  fontSize: '0.9rem',
});

// ============ LOCATION REQUEST ============

export const LocationHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 12,
});

export const LocationText = styled(Typography)({
  fontWeight: 500,
});

// ============ FALLBACK MESSAGE ============

export const FallbackGuidance = styled(Typography)({
  marginTop: 8,
  fontSize: '0.9rem',
  color: '#6B6B6B',
});

export const FallbackNote = styled(Typography)({
  marginTop: 8,
  fontSize: '0.8rem',
  color: '#9A9A9A',
  fontStyle: 'italic',
});