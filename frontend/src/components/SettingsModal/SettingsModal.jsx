'use client';

import { useState, useEffect, useCallback } from 'react';
import { Box, Typography, IconButton, Alert, Snackbar, alpha } from '@mui/material';
import {
  Close,
  SaveOutlined,
  LocalHospitalOutlined,
  PersonOutlined,
  PhoneOutlined,
  WarningAmberOutlined,
} from '../../icons';
import { healthcareColors } from '../../theme';
import { useUserDetails } from '../../context';
import {
  StyledDialog,
  Header,
  FormSection,
  SectionTitle,
  FieldGroup,
  FieldRow,
  StyledTextField,
  SaveButton,
} from './SettingsModal.styles';

export default function SettingsModal({ open, onClose }) {
  const [formData, setFormData] = useState({});
  const [saved, setSaved] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const { userDetails, saveUserDetails } = useUserDetails();
  useEffect(() => {
    if (open) {
      setFormData(userDetails);
      setHasChanges(false);
    }
  }, [open, userDetails]);

  const handleChange = useCallback((field) => (e) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    setHasChanges(true);
  }, []);

  const handleSave = useCallback(() => {
    saveUserDetails(formData);
    setSaved(true);
    setHasChanges(false);
  }, [formData, saveUserDetails]);

  const handleClose = useCallback(() => {
    if (hasChanges) {
    }
    onClose();
  }, [hasChanges, onClose]);

  return (
    <>
      <StyledDialog open={open} onClose={handleClose}>
        <Header>
          <Typography sx={{ fontWeight: 700, fontSize: '1.2rem', color: '#3D3A36' }}>
            Settings
          </Typography>
          <IconButton onClick={handleClose} size="small">
            <Close />
          </IconButton>
        </Header>

        <FormSection>
          <Box>
            <SectionTitle>
              <LocalHospitalOutlined sx={{ color: healthcareColors.primary.main, fontSize: 20 }} />
              <Typography sx={{ fontWeight: 600, color: '#4A4540' }}>
                Preferred Hospital
              </Typography>
            </SectionTitle>
            <FieldGroup>
              <StyledTextField
                label="Hospital Name"
                value={formData.preferredHospital || ''}
                onChange={handleChange('preferredHospital')}
                placeholder="e.g., City General Hospital"
                size="small"
                fullWidth
              />
              <StyledTextField
                label="Hospital Phone"
                value={formData.preferredHospitalPhone || ''}
                onChange={handleChange('preferredHospitalPhone')}
                placeholder="e.g., +91 98765 43210"
                size="small"
                fullWidth
                InputProps={{
                  startAdornment: <PhoneOutlined sx={{ color: '#9A9A9A', mr: 1, fontSize: 18 }} />,
                }}
              />
            </FieldGroup>
          </Box>

          <Box>
            <SectionTitle>
              <PersonOutlined sx={{ color: healthcareColors.primary.main, fontSize: 20 }} />
              <Typography sx={{ fontWeight: 600, color: '#4A4540' }}>
                Preferred Doctor
              </Typography>
            </SectionTitle>
            <FieldGroup>
              <StyledTextField
                label="Doctor Name"
                value={formData.preferredDoctor || ''}
                onChange={handleChange('preferredDoctor')}
                placeholder="e.g., Dr. Sharma"
                size="small"
                fullWidth
              />
              <StyledTextField
                label="Doctor Phone"
                value={formData.preferredDoctorPhone || ''}
                onChange={handleChange('preferredDoctorPhone')}
                placeholder="e.g., +91 98765 43210"
                size="small"
                fullWidth
                InputProps={{
                  startAdornment: <PhoneOutlined sx={{ color: '#9A9A9A', mr: 1, fontSize: 18 }} />,
                }}
              />
            </FieldGroup>
          </Box>

          <Box>
            <SectionTitle>
              <WarningAmberOutlined sx={{ color: '#F57C00', fontSize: 20 }} />
              <Typography sx={{ fontWeight: 600, color: '#4A4540' }}>
                Emergency Contact
              </Typography>
            </SectionTitle>
            <FieldGroup>
              <FieldRow>
                <StyledTextField
                  label="Contact Name"
                  value={formData.emergencyContactName || ''}
                  onChange={handleChange('emergencyContactName')}
                  placeholder="e.g., Family Member"
                  size="small"
                />
                <StyledTextField
                  label="Contact Phone"
                  value={formData.emergencyContactPhone || ''}
                  onChange={handleChange('emergencyContactPhone')}
                  placeholder="+91 98765 43210"
                  size="small"
                  InputProps={{
                    startAdornment: <PhoneOutlined sx={{ color: '#9A9A9A', mr: 1, fontSize: 18 }} />,
                  }}
                />
              </FieldRow>
            </FieldGroup>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1 }}>
            <SaveButton
              variant="contained"
              startIcon={<SaveOutlined />}
              onClick={handleSave}
              disabled={!hasChanges}
            >
              Save Details
            </SaveButton>
          </Box>

          <Alert
            severity="info"
            sx={{
              borderRadius: 2,
              backgroundColor: alpha(healthcareColors.primary.main, 0.08),
              '& .MuiAlert-icon': { color: healthcareColors.primary.main }
            }}
          >
            <Typography sx={{ fontSize: '0.85rem' }}>
              Your details are stored locally on this device and used to provide personalized assistance during emergencies.
            </Typography>
          </Alert>
        </FormSection>
      </StyledDialog>

      <Snackbar
        open={saved}
        autoHideDuration={3000}
        onClose={() => setSaved(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" sx={{ borderRadius: 2 }}>
          Details saved successfully!
        </Alert>
      </Snackbar>
    </>
  );
}
