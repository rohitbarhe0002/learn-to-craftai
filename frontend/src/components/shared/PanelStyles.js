import {
  Box,
  Typography,
  TextField,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  styled,
  alpha,
} from '@mui/material';
import { healthcareColors } from '../../theme';

export const PANEL_COLORS = {
  background: '#FDFBF7',
  border: '#E8E4DC',
  inputBg: '#FFFFFF',
  inputHover: '#D4C4A8',
  title: '#2D2D2D',
  textPrimary: '#2D2D2D',
  textSecondary: '#8A8A8A',
  textMuted: '#9A9A9A',
  scrollThumb: '#D4C4A8',
};

const scrollbarStyles = {
  '&::-webkit-scrollbar': {
    width: 6,
  },
  '&::-webkit-scrollbar-track': {
    background: 'transparent',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: PANEL_COLORS.scrollThumb,
    borderRadius: 3,
  },
};

export const PanelContainer = styled(Box)({
  width: '100%',
  height: '100vh',
  backgroundColor: PANEL_COLORS.background,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
});

export const PanelHeader = styled(Box)({
  padding: '24px 20px 16px',
});

export const PanelTitle = styled(Typography)({
  fontSize: '1.35rem',
  fontWeight: 600,
  color: PANEL_COLORS.title,
  marginBottom: 16,
});

export const PanelSearchField = styled(TextField)({
  '& .MuiOutlinedInput-root': {
    backgroundColor: PANEL_COLORS.inputBg,
    borderRadius: 12,
    fontSize: '0.9rem',
    '& fieldset': {
      borderColor: PANEL_COLORS.border,
    },
    '&:hover fieldset': {
      borderColor: PANEL_COLORS.inputHover,
    },
    '&.Mui-focused fieldset': {
      borderColor: healthcareColors.primary.main,
      borderWidth: 1,
    },
    '& input': {
      padding: '12px 14px',
    },
  },
});

export const PanelList = styled(List)({
  flex: 1,
  overflow: 'auto',
  padding: '8px 12px',
  ...scrollbarStyles,
});

export const PanelListItem = styled(ListItemButton, {
  shouldForwardProp: (prop) => prop !== 'selected',
})(({ selected }) => ({
  borderRadius: 12,
  margin: '4px 0',
  padding: '12px 16px',
  backgroundColor: selected ? alpha(healthcareColors.primary.main, 0.08) : 'transparent',
  border: selected 
    ? `1px solid ${alpha(healthcareColors.primary.main, 0.2)}` 
    : '1px solid transparent',
  transition: 'all 0.2s ease',
  '&:hover': {
    backgroundColor: selected
      ? alpha(healthcareColors.primary.main, 0.12)
      : alpha(healthcareColors.primary.main, 0.04),
  },
}));

export const PanelListIcon = styled(ListItemIcon)({
  minWidth: 40,
  color: healthcareColors.primary.main,
});

export const PanelListText = styled(ListItemText)({
  '& .MuiListItemText-primary': {
    fontSize: '0.9rem',
    fontWeight: 500,
    color: PANEL_COLORS.textPrimary,
  },
  '& .MuiListItemText-secondary': {
    fontSize: '0.75rem',
    color: PANEL_COLORS.textSecondary,
    marginTop: 2,
  },
});

export const PanelEmptyState = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 40,
  textAlign: 'center',
  flex: 1,
});

export const PanelLoadingState = styled(Box)({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: 40,
  flex: 1,
});
