'use client';

import { useState } from 'react';
import { Box, Typography, Button, Chip, Divider, Alert, Link, styled, alpha } from '@mui/material';
import {
  AssignmentOutlined,
  WarningAmber,
  MedicationOutlined,
  LightbulbOutlined,
  HelpOutline,
  Refresh,
} from '../../icons';
import { healthcareColors } from '../../theme';

const ResultContainer = styled(Box)({
  padding: 24,
  display: 'flex',
  flexDirection: 'column',
  gap: 24,
  maxHeight: 'calc(100vh - 200px)',
  overflowY: 'auto',
});

const Section = styled(Box)({
  backgroundColor: '#FDFCFA',
  borderRadius: 16,
  padding: 20,
  border: '1px solid #E8E3DB',
});

const SectionHeader = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  marginBottom: 16,
});

const SectionIcon = styled(Box)({
  width: 36,
  height: 36,
  borderRadius: 10,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: alpha(healthcareColors.primary.main, 0.1),
  color: healthcareColors.primary.main,
});

const SectionTitle = styled(Typography)({
  fontWeight: 600,
  fontSize: '1.05rem',
  color: '#4A4540',
});

const FindingItem = styled(Box)({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  padding: '8px 0',
  '&:not(:last-child)': {
    borderBottom: '1px solid #F0EBE3',
  },
});

const Bullet = styled(Box)({
  width: 6,
  height: 6,
  borderRadius: '50%',
  backgroundColor: healthcareColors.primary.main,
  marginTop: 8,
  flexShrink: 0,
});

const AbnormalTable = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
});

const AbnormalRow = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: 12,
  backgroundColor: alpha('#FFA726', 0.08),
  borderRadius: 10,
  border: '1px solid #FFE0B2',
});

const MedicationChip = styled(Chip)({
  margin: 4,
  backgroundColor: alpha(healthcareColors.primary.main, 0.1),
  color: healthcareColors.primary.dark,
  fontWeight: 500,
});

const QuestionCard = styled(Box)({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  padding: 12,
  backgroundColor: '#F8F6F3',
  borderRadius: 10,
  marginBottom: 8,
});

const QuestionNumber = styled(Box)({
  width: 24,
  height: 24,
  borderRadius: '50%',
  backgroundColor: healthcareColors.primary.main,
  color: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.8rem',
  fontWeight: 600,
  flexShrink: 0,
});

const DisclaimerAlert = styled(Alert)({
  borderRadius: 12,
  backgroundColor: alpha('#FFA726', 0.1),
  border: '1px solid #FFE0B2',
  '& .MuiAlert-icon': {
    color: '#F57C00',
  },
});

const UploadAnotherButton = styled(Button)({
  padding: '12px 32px',
  borderRadius: 12,
  fontWeight: 600,
  textTransform: 'none',
  fontSize: '1rem',
  backgroundColor: healthcareColors.primary.main,
  '&:hover': {
    backgroundColor: healthcareColors.primary.dark,
  },
});

export default function ReportResult({ result, onUploadAnother, compact = false }) {
  const [showAllFindings, setShowAllFindings] = useState(false);
  
  if (!result) return null;

  const {
    summary,
    keyFindings = [],
    abnormalValues = [],
    medicationsMentioned = [],
    recommendations = [],
    questionsToAskDoctor = [],
  } = result;

  if (compact) {
    const INITIAL_FINDINGS_COUNT = 4;
    const hasMoreFindings = keyFindings.length > INITIAL_FINDINGS_COUNT;
    const displayedFindings = showAllFindings ? keyFindings : keyFindings.slice(0, INITIAL_FINDINGS_COUNT);
    const remainingCount = keyFindings.length - INITIAL_FINDINGS_COUNT;

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {summary && (
          <Typography sx={{ color: '#5D574E', lineHeight: 1.7, fontSize: '0.9rem' }}>
            {summary}
          </Typography>
        )}
        
        {keyFindings.length > 0 && (
          <Box>
            <Typography sx={{ fontWeight: 600, color: '#4A4540', mb: 1, fontSize: '0.9rem' }}>
              Key Findings
            </Typography>
            {displayedFindings.map((finding, index) => (
              <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 0.5 }}>
                <Box sx={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: '#7D8B6F', mt: 0.8, flexShrink: 0 }} />
                <Typography sx={{ color: '#5D574E', fontSize: '0.85rem' }}>{finding}</Typography>
              </Box>
            ))}
            {hasMoreFindings && (
              <Link
                component="button"
                onClick={() => setShowAllFindings(!showAllFindings)}
                sx={{ 
                  fontSize: '0.8rem', 
                  color: '#7D8B6F',
                  fontWeight: 500,
                  mt: 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  textDecoration: 'none',
                  cursor: 'pointer',
                  '&:hover': {
                    color: '#5D6B4F',
                    textDecoration: 'underline',
                  }
                }}
              >
                {showAllFindings ? '← Show less' : `+${remainingCount} more findings →`}
              </Link>
            )}
          </Box>
        )}

        {abnormalValues.length > 0 && (
          <Box sx={{ 
            p: 1.5, 
            backgroundColor: 'rgba(255, 167, 38, 0.08)', 
            borderRadius: 2,
            border: '1px solid #FFE0B2'
          }}>
            <Typography sx={{ fontWeight: 600, color: '#F57C00', fontSize: '0.85rem', mb: 0.5 }}>
              ⚠️ {abnormalValues.length} value(s) outside normal range
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: '#5D574E' }}>
              {abnormalValues.map(v => v.test).join(', ')}
            </Typography>
          </Box>
        )}
      </Box>
    );
  }

  return (
    <ResultContainer>
      <DisclaimerAlert severity="warning">
        <Typography sx={{ fontWeight: 500, mb: 0.5 }}>Important Disclaimer</Typography>
        <Typography sx={{ fontSize: '0.85rem' }}>
          This analysis is AI-generated for informational purposes only. It is not a medical diagnosis. 
          Please consult a qualified healthcare professional for proper interpretation and advice.
        </Typography>
      </DisclaimerAlert>

      {summary && (
        <Section>
          <SectionHeader>
            <SectionIcon><AssignmentOutlined /></SectionIcon>
            <SectionTitle>Summary</SectionTitle>
          </SectionHeader>
          <Typography sx={{ color: '#5D574E', lineHeight: 1.7 }}>
            {summary}
          </Typography>
        </Section>
      )}

      {keyFindings.length > 0 && (
        <Section>
          <SectionHeader>
            <SectionIcon><AssignmentOutlined /></SectionIcon>
            <SectionTitle>Key Findings</SectionTitle>
          </SectionHeader>
          {keyFindings.map((finding, index) => (
            <FindingItem key={index}>
              <Bullet />
              <Typography sx={{ color: '#5D574E', fontSize: '0.95rem' }}>
                {finding}
              </Typography>
            </FindingItem>
          ))}
        </Section>
      )}

      {abnormalValues.length > 0 && (
        <Section>
          <SectionHeader>
            <SectionIcon sx={{ backgroundColor: alpha('#FFA726', 0.15), color: '#F57C00' }}>
              <WarningAmber />
            </SectionIcon>
            <SectionTitle>Values Outside Normal Range</SectionTitle>
          </SectionHeader>
          <AbnormalTable>
            {abnormalValues.map((item, index) => (
              <AbnormalRow key={index}>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 600, color: '#4A4540', mb: 0.5 }}>
                    {item.test}
                  </Typography>
                  <Typography sx={{ fontSize: '0.9rem', color: '#6B6560' }}>
                    Value: <strong>{item.value}</strong>
                    {item.range && ` (Normal: ${item.range})`}
                  </Typography>
                  {item.note && (
                    <Typography sx={{ fontSize: '0.85rem', color: '#8B8579', mt: 0.5 }}>
                      {item.note}
                    </Typography>
                  )}
                </Box>
              </AbnormalRow>
            ))}
          </AbnormalTable>
        </Section>
      )}

      {medicationsMentioned.length > 0 && (
        <Section>
          <SectionHeader>
            <SectionIcon><MedicationOutlined /></SectionIcon>
            <SectionTitle>Medications Mentioned</SectionTitle>
          </SectionHeader>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {medicationsMentioned.map((med, index) => (
              <MedicationChip key={index} label={med} />
            ))}
          </Box>
        </Section>
      )}

      {recommendations.length > 0 && (
        <Section>
          <SectionHeader>
            <SectionIcon><LightbulbOutlined /></SectionIcon>
            <SectionTitle>Recommendations</SectionTitle>
          </SectionHeader>
          {recommendations.map((rec, index) => (
            <FindingItem key={index}>
              <Bullet />
              <Typography sx={{ color: '#5D574E', fontSize: '0.95rem' }}>
                {rec}
              </Typography>
            </FindingItem>
          ))}
        </Section>
      )}

      {questionsToAskDoctor.length > 0 && (
        <Section>
          <SectionHeader>
            <SectionIcon><HelpOutline /></SectionIcon>
            <SectionTitle>Questions to Ask Your Doctor</SectionTitle>
          </SectionHeader>
          {questionsToAskDoctor.map((question, index) => (
            <QuestionCard key={index}>
              <QuestionNumber>{index + 1}</QuestionNumber>
              <Typography sx={{ color: '#5D574E', fontSize: '0.95rem' }}>
                {question}
              </Typography>
            </QuestionCard>
          ))}
        </Section>
      )}

      {onUploadAnother && (
        <>
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <UploadAnotherButton
              variant="contained"
              startIcon={<Refresh />}
              onClick={onUploadAnother}
            >
              Upload Another Report
            </UploadAnotherButton>
          </Box>
        </>
      )}
    </ResultContainer>
  );
}
