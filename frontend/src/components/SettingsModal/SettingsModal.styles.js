import { Dialog, Box, TextField, Button, styled } from '@mui/material';
import { healthcareColors } from '../../theme';

export const StyledDialog = styled(Dialog)({
  '& .MuiDialog-paper': {
    borderRadius: 16,
    maxWidth: 520,
    width: '100%',
    maxHeight: '85vh',
  },
});

export const Header = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '16px 24px',
  borderBottom: '1px solid #E8E3DB',
});

export const FormSection = styled(Box)({
  padding: '20px 24px',
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
  overflow: 'auto',
  maxHeight: 'calc(85vh - 80px)',
});

export const SectionTitle = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  marginBottom: 4,
});

export const FieldGroup = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
});

export const FieldRow = styled(Box)({
  display: 'flex',
  gap: 12,
  '& > *': {
    flex: 1,
  },
});

export const StyledTextField = styled(TextField)({
  '& .MuiOutlinedInput-root': {
    borderRadius: 10,
    backgroundColor: '#FDFCFA',
    '&:hover fieldset': {
      borderColor: healthcareColors.primary.light,
    },
    '&.Mui-focused fieldset': {
      borderColor: healthcareColors.primary.main,
    },
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: healthcareColors.primary.main,
  },
});

export const SaveButton = styled(Button)({
  borderRadius: 10,
  padding: '10px 24px',
  textTransform: 'none',
  fontWeight: 600,
  backgroundColor: healthcareColors.primary.main,
  '&:hover': {
    backgroundColor: healthcareColors.primary.dark,
  },
});
