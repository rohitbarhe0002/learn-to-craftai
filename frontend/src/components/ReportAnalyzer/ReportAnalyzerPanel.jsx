'use client';

import { useState, useCallback } from 'react';
import { Box, Typography, Alert, styled, alpha } from '@mui/material';
import { BiotechOutlined } from '../../icons';
import { healthcareColors } from '../../theme';
import { analyzeReport } from '../../services/reportApi';
import ReportUploader from './ReportUploader';
import ReportResult from './ReportResult';

const PanelContainer = styled(Box)({
  width: '100%',
  height: '100%',
  backgroundColor: '#FAF8F5',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
});

const PanelHeader = styled(Box)({
  padding: '20px 20px 16px',
  borderBottom: '1px solid #E8E3DB',
});

const HeaderIcon = styled(Box)({
  width: 44,
  height: 44,
  borderRadius: 12,
  backgroundColor: alpha(healthcareColors.primary.main, 0.12),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 12,
});

const PanelTitle = styled(Typography)({
  fontSize: '1.25rem',
  fontWeight: 700,
  color: '#3D3A36',
  marginBottom: 4,
});

const PanelSubtitle = styled(Typography)({
  fontSize: '0.9rem',
  color: '#7A746A',
  lineHeight: 1.5,
});

const ContentArea = styled(Box)({
  flex: 1,
  overflowY: 'auto',
});

const ErrorAlert = styled(Alert)({
  margin: 16,
  borderRadius: 12,
});

export default function ReportAnalyzerPanel() {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);

  const handleAnalyze = useCallback(async (file) => {
    setIsAnalyzing(true);
    setError(null);
    setUploadProgress(0);

    try {
      const result = await analyzeReport(file, setUploadProgress);
      
      if (result.error) {
        setError(result.error);
      } else {
        setAnalysisResult(result);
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
    setError(null);
  }, []);

  return (
    <PanelContainer>
      <PanelHeader>
        <HeaderIcon>
          <BiotechOutlined sx={{ fontSize: 26, color: healthcareColors.primary.main }} />
        </HeaderIcon>
        <PanelTitle>Medical Report Analyzer</PanelTitle>
        <PanelSubtitle>
          Upload your medical report to get a clear, easy-to-understand explanation of your results.
        </PanelSubtitle>
      </PanelHeader>

      <ContentArea>
        {error && (
          <ErrorAlert severity="error" onClose={() => setError(null)}>
            {error}
          </ErrorAlert>
        )}

        {analysisResult ? (
          <ReportResult 
            result={analysisResult} 
            onUploadAnother={handleUploadAnother} 
          />
        ) : (
          <ReportUploader
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            uploadProgress={uploadProgress}
          />
        )}
      </ContentArea>
    </PanelContainer>
  );
}
