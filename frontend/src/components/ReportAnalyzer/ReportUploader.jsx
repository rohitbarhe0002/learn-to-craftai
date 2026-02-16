'use client';

import { useState, useCallback, useRef } from 'react';
import { Box, Typography, Button, LinearProgress, Alert, styled, alpha } from '@mui/material';
import { CloudUploadOutlined, InsertDriveFileOutlined, Close } from '../../icons';
import { healthcareColors } from '../../theme';
import { validateFile, ALLOWED_TYPES, MAX_FILE_SIZE_LABEL, formatFileSize } from '../../utils/fileValidation';

const UploadContainer = styled(Box)({
  padding: 24,
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
});

const DropZone = styled(Box)(({ isDragging, hasFile }) => ({
  border: `2px dashed ${isDragging ? healthcareColors.primary.main : '#D0C5B4'}`,
  borderRadius: 16,
  padding: 40,
  textAlign: 'center',
  backgroundColor: isDragging ? alpha(healthcareColors.primary.main, 0.05) : hasFile ? '#F8F6F3' : '#FDFCFA',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  '&:hover': {
    borderColor: healthcareColors.primary.main,
    backgroundColor: alpha(healthcareColors.primary.main, 0.02),
  },
}));

const UploadIcon = styled(CloudUploadOutlined)({
  fontSize: 48,
  color: healthcareColors.primary.main,
  marginBottom: 12,
});

const FilePreview = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: 16,
  backgroundColor: '#F5F0E8',
  borderRadius: 12,
});

const FileIcon = styled(InsertDriveFileOutlined)({
  fontSize: 32,
  color: healthcareColors.primary.main,
});

const RemoveButton = styled(Button)({
  minWidth: 'auto',
  padding: 4,
  color: '#888',
  '&:hover': { color: '#E53935' },
});

const AnalyzeButton = styled(Button)({
  padding: '12px 32px',
  borderRadius: 12,
  fontWeight: 600,
  textTransform: 'none',
  fontSize: '1rem',
  backgroundColor: healthcareColors.primary.main,
  '&:hover': {
    backgroundColor: healthcareColors.primary.dark,
  },
  '&:disabled': {
    backgroundColor: '#D0C5B4',
  },
});

const SupportedFormats = styled(Typography)({
  fontSize: '0.8rem',
  color: '#8B8579',
  marginTop: 8,
});

const PrivacyNote = styled(Alert)({
  borderRadius: 12,
  backgroundColor: alpha(healthcareColors.primary.main, 0.08),
  '& .MuiAlert-icon': {
    color: healthcareColors.primary.main,
  },
});

export default function ReportUploader({ onAnalyze, isAnalyzing, uploadProgress, error: externalError, onClearError }) {
  const [file, setFile] = useState(null);
  const [localError, setLocalError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const error = localError || externalError;

  const clearError = useCallback(() => {
    setLocalError(null);
    onClearError?.();
  }, [onClearError]);

  const handleFileSelect = useCallback((selectedFile) => {
    clearError();
    const validation = validateFile(selectedFile);

    if (!validation.valid) {
      setLocalError(validation.error);
      setFile(null);
      return;
    }

    setFile(selectedFile);
  }, [clearError]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  }, [handleFileSelect]);

  const handleInputChange = useCallback((e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFileSelect(selectedFile);
    }
  }, [handleFileSelect]);

  const handleRemoveFile = useCallback(() => {
    setFile(null);
    clearError();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [clearError]);

  const handleAnalyzeClick = useCallback(() => {
    if (file) {
      onAnalyze(file);
    }
  }, [file, onAnalyze]);

  const handleZoneClick = useCallback(() => {
    if (!isAnalyzing) {
      fileInputRef.current?.click();
    }
  }, [isAnalyzing]);

  return (
    <UploadContainer>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={handleInputChange}
        style={{ display: 'none' }}
      />

      <DropZone
        isDragging={isDragging}
        hasFile={!!file}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleZoneClick}
      >
        {!file ? (
          <>
            <UploadIcon />
            <Typography sx={{ fontWeight: 600, fontSize: '1.1rem', color: '#4A4540', mb: 1 }}>
              Drag & drop your medical report here
            </Typography>
            <Typography sx={{ color: '#8B8579', mb: 2 }}>
              or click to browse files
            </Typography>
            <SupportedFormats>
              Supported: {Object.values(ALLOWED_TYPES).join(', ')} • Max size: {MAX_FILE_SIZE_LABEL}
            </SupportedFormats>
          </>
        ) : (
          <FilePreview onClick={(e) => e.stopPropagation()}>
            <FileIcon />
            <Box sx={{ flex: 1, textAlign: 'left' }}>
              <Typography sx={{ fontWeight: 500, color: '#4A4540' }}>
                {file.name}
              </Typography>
              <Typography sx={{ fontSize: '0.85rem', color: '#8B8579' }}>
                {formatFileSize(file.size)}
              </Typography>
            </Box>
            {!isAnalyzing && (
              <RemoveButton onClick={handleRemoveFile}>
                <Close />
              </RemoveButton>
            )}
          </FilePreview>
        )}
      </DropZone>

      {error && (
        <Alert severity="error" sx={{ borderRadius: 2 }} onClose={clearError}>
          {error}
        </Alert>
      )}

      {isAnalyzing && (
        <Box>
          <Typography sx={{ fontSize: '0.9rem', color: '#6B6560', mb: 1 }}>
            {uploadProgress < 100 ? 'Uploading...' : 'Analyzing report...'}
          </Typography>
          <LinearProgress
            variant={uploadProgress < 100 ? 'determinate' : 'indeterminate'}
            value={uploadProgress}
            sx={{
              height: 8,
              borderRadius: 4,
              backgroundColor: '#E8E3DB',
              '& .MuiLinearProgress-bar': {
                backgroundColor: healthcareColors.primary.main,
              },
            }}
          />
        </Box>
      )}

      <AnalyzeButton
        variant="contained"
        disabled={!file || isAnalyzing}
        onClick={handleAnalyzeClick}
      >
        {isAnalyzing ? 'Analyzing...' : 'Analyze Report'}
      </AnalyzeButton>

      <PrivacyNote severity="info" icon={false}>
        <Typography sx={{ fontSize: '0.85rem', color: '#5D574E' }}>
          🔒 Your report is processed securely and not stored after analysis.
          This analysis is for informational purposes only and does not constitute medical advice.
        </Typography>
      </PrivacyNote>
    </UploadContainer>
  );
}
