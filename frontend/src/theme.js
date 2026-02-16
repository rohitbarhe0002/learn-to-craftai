import { createTheme } from '@mui/material/styles';

// Healthcare-focused color palette
const healthcareColors = {
  // Primary - Olive/Sage green (medical, calming)
  primary: {
    main: '#6B7B5F',
    light: '#8A9A7D',
    dark: '#4D5A43',
    contrastText: '#FFFFFF',
  },
  // Secondary - Warm beige/cream
  secondary: {
    main: '#D4C4A8',
    light: '#E8DCC6',
    dark: '#B8A88C',
    contrastText: '#2D2D2D',
  },
  // Background colors
  background: {
    default: '#F5F0E8', // Warm cream
    paper: '#FFFFFF',
    sidebar: '#2D2D2D', // Dark sidebar
    topics: '#FDFBF7', // Light cream for topics panel
    chat: '#FAF8F4', // Slightly warmer for chat
  },
  // Text colors
  text: {
    primary: '#2D2D2D',
    secondary: '#6B6B6B',
    light: '#9A9A9A',
  },
  // Accent colors
  accent: {
    olive: '#7D8B6F',
    brown: '#8B7355',
    sage: '#9CAF88',
  },
  // Chat bubble colors
  chat: {
    user: '#6B7B5F',
    userText: '#FFFFFF',
    assistant: '#F0ECE3',
    assistantText: '#2D2D2D',
  },
  // Status colors
  success: '#7D8B6F',
  warning: '#D4A574',
  error: '#C47474',
  info: '#7494A8',
};

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: healthcareColors.primary,
    secondary: healthcareColors.secondary,
    background: {
      default: healthcareColors.background.default,
      paper: healthcareColors.background.paper,
    },
    text: healthcareColors.text,
    success: { main: healthcareColors.success },
    warning: { main: healthcareColors.warning },
    error: { main: healthcareColors.error },
    info: { main: healthcareColors.info },
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2rem',
      fontWeight: 600,
      color: healthcareColors.text.primary,
    },
    h2: {
      fontSize: '1.5rem',
      fontWeight: 600,
      color: healthcareColors.text.primary,
    },
    h3: {
      fontSize: '1.25rem',
      fontWeight: 600,
      color: healthcareColors.text.primary,
    },
    h4: {
      fontSize: '1.1rem',
      fontWeight: 600,
      color: healthcareColors.text.primary,
    },
    body1: {
      fontSize: '0.95rem',
      color: healthcareColors.text.primary,
    },
    body2: {
      fontSize: '0.875rem',
      color: healthcareColors.text.secondary,
    },
    caption: {
      fontSize: '0.75rem',
      color: healthcareColors.text.light,
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 2px 8px rgba(0, 0, 0, 0.04)',
    '0px 4px 12px rgba(0, 0, 0, 0.06)',
    '0px 6px 16px rgba(0, 0, 0, 0.08)',
    '0px 8px 24px rgba(0, 0, 0, 0.10)',
    ...Array(20).fill('0px 8px 24px rgba(0, 0, 0, 0.10)'),
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          textTransform: 'none',
          fontWeight: 500,
          padding: '10px 24px',
        },
        contained: {
          boxShadow: '0px 2px 8px rgba(107, 123, 95, 0.2)',
          '&:hover': {
            boxShadow: '0px 4px 12px rgba(107, 123, 95, 0.3)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0px 2px 12px rgba(0, 0, 0, 0.04)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 24,
            backgroundColor: '#FFFFFF',
            '& fieldset': {
              borderColor: '#E0DCD4',
            },
            '&:hover fieldset': {
              borderColor: healthcareColors.primary.light,
            },
            '&.Mui-focused fieldset': {
              borderColor: healthcareColors.primary.main,
            },
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          '&:hover': {
            backgroundColor: 'rgba(107, 123, 95, 0.08)',
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          margin: '4px 8px',
          '&:hover': {
            backgroundColor: 'rgba(107, 123, 95, 0.08)',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(107, 123, 95, 0.12)',
            '&:hover': {
              backgroundColor: 'rgba(107, 123, 95, 0.16)',
            },
          },
        },
      },
    },
  },
});

export { healthcareColors };
export default theme;
