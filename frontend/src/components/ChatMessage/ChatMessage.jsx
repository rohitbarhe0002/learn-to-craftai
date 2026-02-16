'use client';

import { useState } from 'react';
import { Box, Typography, CardContent, Chip, List, ListItemIcon, ListItemText, alpha } from '@mui/material';
import {
    CheckCircleOutline,
    Warning,
    LocalHospital,
    Medication,
    HealthAndSafety,
    ErrorOutline,
    LocationOn,
    PhoneOutlined,
    PersonOutlined,
    SettingsOutlined,
} from '../../icons';
import { healthcareColors } from '../../theme';
import { generateHealthReport, extractReportData } from '../../utils/reportGenerator';
import { markdownToHTML } from '../../utils/markdown';
import { useUserDetails } from '../../context';
import {
    MessageWrapper,
    UserBubble,
    AssistantBubble,
    EmergencyBubble,
    EmergencyHeader,
    EmergencyHeaderText,
    EmergencyMessage,
    DoNowList,
    DoNowItem,
    DoNowText,
    AvoidBox,
    AvoidLabel,
    AvoidText,
    EmergencyButtonsRow,
    EmergencyButton,
    SavedContactsSection,
    SavedContactsTitle,
    SavedContactCard,
    SavedContactInfo,
    SavedContactIcon,
    SavedContactName,
    SavedContactPhone,
    SavedCallButton,
    NoContactsBox,
    NoContactsText,
    AddSettingsLink,
    EmergencyDisclaimer,
    InfoCard,
    CardHeader,
    CardHeaderText,
    CardContentItem,
    CardItemTitle,
    CardItemSubtext,
    CardItemPrecaution,
    SectionTitle,
    SectionContent,
    DisclaimerText,
    WarningBox,
    WarningText,
    QuestionCard,
    QuestionItem,
    QuestionNumber,
    QuestionText,
    OptionalQuestionText,
    NoteText,
    HealthcareListItem,
    HealthcareItemName,
    HealthcareItemArea,
    HealthcareItemDesc,
    NextStepsBox,
    NextStepsTitle,
    NextStepText,
    DiseaseTitle,
    DiseaseDescription,
    CauseItem,
    MedicineItem,
    ActionButton,
    ErrorContent,
    ErrorText,
    LocationHeader,
    LocationText,
    FallbackGuidance,
    FallbackNote,
} from './ChatMessage.styles';

const handleCall = (number) => {
    if (number) {
        window.location.href = `tel:${number.replace(/\s+/g, '')}`;
    }
};

function EmergencyMessageComponent({ content, emergencyDetails, isHydrated, onOpenSettings }) {
    const hasSavedHospital = emergencyDetails?.hospital?.phone;
    const hasSavedDoctor = emergencyDetails?.doctor?.phone;
    const hasSavedEmergencyContact = emergencyDetails?.emergencyContact?.phone;
    const hasAnySavedContact = hasSavedHospital || hasSavedDoctor || hasSavedEmergencyContact;

    return (
        <MessageWrapper>
            <EmergencyBubble>
                <EmergencyHeader>
                    <EmergencyHeaderText>
                        {content.urgentAction || 'Call 112 (Emergency) or 102 (Ambulance) immediately'}
                    </EmergencyHeaderText>
                </EmergencyHeader>

                {content.message && <EmergencyMessage>{content.message}</EmergencyMessage>}

                {content.doNow?.length > 0 && (
                    <Box sx={{ mb: 2 }}>
                        <SectionTitle sx={{ color: '#DC2626' }}>
                            <Warning sx={{ fontSize: 18, color: '#DC2626' }} />
                            Do This NOW:
                        </SectionTitle>
                        <DoNowList dense disablePadding>
                            {content.doNow.map((action, idx) => (
                                <DoNowItem key={idx}>
                                    <DoNowText>{idx + 1}. {action}</DoNowText>
                                </DoNowItem>
                            ))}
                        </DoNowList>
                    </Box>
                )}

                {content.doNotDo?.length > 0 && (
                    <AvoidBox>
                        <AvoidLabel>Avoid:</AvoidLabel>
                        {content.doNotDo.map((item, idx) => (
                            <AvoidText key={idx}>• {item}</AvoidText>
                        ))}
                    </AvoidBox>
                )}

                <EmergencyButtonsRow>
                    <EmergencyButton variant="contained" onClick={() => handleCall('112')}>
                        🚨 Call 112
                    </EmergencyButton>
                    <EmergencyButton variant="contained" onClick={() => handleCall('102')}>
                        🚑 Call 102
                    </EmergencyButton>
                </EmergencyButtonsRow>

                {isHydrated && (
                    <SavedContactsSection>
                        <SavedContactsTitle>
                            <PersonOutlined sx={{ fontSize: 18 }} />
                            Your Saved Emergency Options
                        </SavedContactsTitle>

                        {hasAnySavedContact ? (
                            <Box>
                                {hasSavedHospital && (
                                    <SavedContactCard>
                                        <SavedContactInfo>
                                            <SavedContactIcon bgcolor={alpha('#EF4444', 0.1)}>
                                                <LocalHospital sx={{ color: '#EF4444', fontSize: 20 }} />
                                            </SavedContactIcon>
                                            <Box>
                                                <SavedContactName>{emergencyDetails.hospital.name || 'Preferred Hospital'}</SavedContactName>
                                                <SavedContactPhone>{emergencyDetails.hospital.phone}</SavedContactPhone>
                                            </Box>
                                        </SavedContactInfo>
                                        <SavedCallButton bgcolor="#EF4444" startIcon={<PhoneOutlined sx={{ fontSize: 16 }} />}
                                            onClick={() => handleCall(emergencyDetails.hospital.phone)}>Call</SavedCallButton>
                                    </SavedContactCard>
                                )}

                                {hasSavedDoctor && (
                                    <SavedContactCard>
                                        <SavedContactInfo>
                                            <SavedContactIcon bgcolor={alpha('#7D8B6F', 0.1)}>
                                                <PersonOutlined sx={{ color: '#7D8B6F', fontSize: 20 }} />
                                            </SavedContactIcon>
                                            <Box>
                                                <SavedContactName>{emergencyDetails.doctor.name || 'Preferred Doctor'}</SavedContactName>
                                                <SavedContactPhone>{emergencyDetails.doctor.phone}</SavedContactPhone>
                                            </Box>
                                        </SavedContactInfo>
                                        <SavedCallButton bgcolor="#7D8B6F" startIcon={<PhoneOutlined sx={{ fontSize: 16 }} />}
                                            onClick={() => handleCall(emergencyDetails.doctor.phone)}>Call</SavedCallButton>
                                    </SavedContactCard>
                                )}

                                {hasSavedEmergencyContact && (
                                    <SavedContactCard>
                                        <SavedContactInfo>
                                            <SavedContactIcon bgcolor={alpha('#F59E0B', 0.1)}>
                                                <PhoneOutlined sx={{ color: '#F59E0B', fontSize: 20 }} />
                                            </SavedContactIcon>
                                            <Box>
                                                <SavedContactName>{emergencyDetails.emergencyContact.name || 'Emergency Contact'}</SavedContactName>
                                                <SavedContactPhone>{emergencyDetails.emergencyContact.phone}</SavedContactPhone>
                                            </Box>
                                        </SavedContactInfo>
                                        <SavedCallButton bgcolor="#F59E0B" startIcon={<PhoneOutlined sx={{ fontSize: 16 }} />}
                                            onClick={() => handleCall(emergencyDetails.emergencyContact.phone)}>Call</SavedCallButton>
                                    </SavedContactCard>
                                )}

                                {(!hasSavedHospital || !hasSavedEmergencyContact) && (
                                    <Box sx={{ mt: 1, textAlign: 'right' }}>
                                        <AddSettingsLink onClick={onOpenSettings}>
                                            <SettingsOutlined sx={{ fontSize: 14 }} />
                                            Add more contacts in Settings
                                        </AddSettingsLink>
                                    </Box>
                                )}
                            </Box>
                        ) : (
                            <NoContactsBox>
                                <NoContactsText>No emergency contacts saved yet.</NoContactsText>
                                <AddSettingsLink onClick={onOpenSettings} sx={{ color: '#DC2626', fontWeight: 600, fontSize: '0.85rem' }}>
                                    <SettingsOutlined sx={{ fontSize: 16 }} />
                                    Add your preferred hospital & emergency contact in Settings
                                </AddSettingsLink>
                            </NoContactsBox>
                        )}
                    </SavedContactsSection>
                )}

                <EmergencyDisclaimer>
                    {content.disclaimer || 'This is an emergency. Call 112 or go to the nearest hospital immediately.'}
                </EmergencyDisclaimer>
            </EmergencyBubble>
        </MessageWrapper>
    );
}

const GUIDANCE_SECTION_STYLE = {
    'Possible Causes': { icon: HealthAndSafety, color: healthcareColors.primary.main },
    'Self-Care Tips': { icon: CheckCircleOutline, color: '#10B981' },
    'Common OTC Options': { icon: Medication, color: '#6366F1' },
    'When to See a Doctor': { icon: LocalHospital, color: '#D97706', severity: 'warning' },
    'Emergency Warning': { icon: Warning, color: '#DC2626', severity: 'error' },
    'Disclaimer': { icon: null, color: '#888', isDisclaimer: true },
};

function GuidanceSection({ title, text }) {
    const style = GUIDANCE_SECTION_STYLE[title] || { icon: HealthAndSafety, color: healthcareColors.primary.main };
    const lines = (text || '').split('\n').filter(Boolean);

    if (style.isDisclaimer) {
        return <DisclaimerText>{text}</DisclaimerText>;
    }

    if (style.severity) {
        const IconComp = style.icon;
        return (
            <WarningBox severity={style.severity} sx={{ mt: 2 }}>
                <SectionTitle sx={{ color: style.color }}>
                    {IconComp && <IconComp className="warning-icon" sx={{ fontSize: 18 }} />}
                    {title}
                </SectionTitle>
                <List dense disablePadding>
                    {lines.map((item, idx) => (
                        <Box key={idx} sx={{ py: 0.25 }}>
                            <WarningText severity={style.severity}>{item.startsWith('•') ? item : `• ${item}`}</WarningText>
                        </Box>
                    ))}
                </List>
            </WarningBox>
        );
    }

    const IconComp = style.icon;
    return (
        <InfoCard sx={{ mt: 2 }}>
            <CardHeader color={style.color}>
                {IconComp && <IconComp sx={{ fontSize: 20, color: style.color }} />}
                <CardHeaderText>{title}</CardHeaderText>
            </CardHeader>
            <CardContent>
                <List dense disablePadding>
                    {lines.map((item, idx) => (
                        <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', py: 0.5 }}>
                            <ListItemIcon sx={{ minWidth: 28 }}>
                                <CheckCircleOutline sx={{ fontSize: 16, color: style.color }} />
                            </ListItemIcon>
                            <ListItemText primary={item.replace(/^[•\-]\s*/, '')} primaryTypographyProps={{ fontSize: '0.85rem' }} />
                        </Box>
                    ))}
                </List>
            </CardContent>
        </InfoCard>
    );
}

function HealthGuidanceMessage({ content }) {
    const hasGuidanceArray = Array.isArray(content.guidance) && content.guidance.length > 0;
    const hasOldFormat = content.possible_causes || content.self_care;

    // New contract format: render guidance[] sections
    if (hasGuidanceArray && !hasOldFormat) {
        return (
            <MessageWrapper>
                <AssistantBubble sx={{ maxWidth: '90%', padding: '20px 24px' }}>
                    {content.summary && <SectionContent>{content.summary}</SectionContent>}
                    {content.guidance.map((section, idx) => (
                        <GuidanceSection key={idx} title={section.title} text={section.text} />
                    ))}
                </AssistantBubble>
            </MessageWrapper>
        );
    }

    // Old format (backward compat for historical messages)
    return (
        <MessageWrapper>
            <AssistantBubble sx={{ maxWidth: '90%', padding: '20px 24px' }}>
                {content.summary && <SectionContent>{content.summary}</SectionContent>}

                {content.possible_causes?.length > 0 && (
                    <InfoCard>
                        <CardHeader color={healthcareColors.primary.main}>
                            <HealthAndSafety sx={{ fontSize: 20, color: healthcareColors.primary.main }} />
                            <CardHeaderText>Possible Causes</CardHeaderText>
                        </CardHeader>
                        <CardContent sx={{ py: 1.5 }}>
                            {content.possible_causes.map((cause, idx) => (
                                <CardContentItem key={idx}>
                                    <CardItemTitle>{cause.name}</CardItemTitle>
                                    {(cause.why_possible || cause.reason) && <CardItemSubtext>{cause.why_possible || cause.reason}</CardItemSubtext>}
                                </CardContentItem>
                            ))}
                        </CardContent>
                    </InfoCard>
                )}

                {content.self_care?.length > 0 && (
                    <InfoCard sx={{ mt: 2 }}>
                        <CardHeader color="#10B981">
                            <CheckCircleOutline sx={{ fontSize: 20, color: '#10B981' }} />
                            <CardHeaderText>Self-Care Tips</CardHeaderText>
                        </CardHeader>
                        <CardContent>
                            <List dense disablePadding>
                                {content.self_care.map((tip, idx) => (
                                    <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', py: 0.5 }}>
                                        <ListItemIcon sx={{ minWidth: 28 }}>
                                            <CheckCircleOutline sx={{ fontSize: 16, color: '#10B981' }} />
                                        </ListItemIcon>
                                        <ListItemText primary={tip} primaryTypographyProps={{ fontSize: '0.85rem' }} />
                                    </Box>
                                ))}
                            </List>
                        </CardContent>
                    </InfoCard>
                )}

                {content.commonly_used_otc_options?.length > 0 && (
                    <InfoCard sx={{ mt: 2 }}>
                        <CardHeader color="#6366F1">
                            <Medication sx={{ fontSize: 20, color: '#6366F1' }} />
                            <CardHeaderText>Common OTC Options</CardHeaderText>
                        </CardHeader>
                        <CardContent>
                            {content.commonly_used_otc_options.map((opt, idx) => (
                                <CardContentItem key={idx}>
                                    <CardItemTitle>{opt.name}</CardItemTitle>
                                    {opt.purpose && <CardItemSubtext>{opt.purpose}</CardItemSubtext>}
                                    {opt.precautions && <CardItemPrecaution>Precautions: {opt.precautions}</CardItemPrecaution>}
                                </CardContentItem>
                            ))}
                        </CardContent>
                    </InfoCard>
                )}

                {(content.when_to_see_a_doctor || content.when_to_see_doctor)?.length > 0 && (
                    <WarningBox severity="warning" sx={{ mt: 2 }}>
                        <SectionTitle sx={{ color: '#D97706' }}>
                            <LocalHospital className="warning-icon" sx={{ fontSize: 18 }} />
                            When to See a Doctor
                        </SectionTitle>
                        <List dense disablePadding>
                            {(content.when_to_see_a_doctor || content.when_to_see_doctor).map((item, idx) => (
                                <Box key={idx} sx={{ py: 0.25 }}>
                                    <WarningText severity="warning">• {item}</WarningText>
                                </Box>
                            ))}
                        </List>
                    </WarningBox>
                )}

                {content.emergency_warning?.length > 0 && (
                    <WarningBox severity="error" sx={{ mt: 2 }}>
                        <SectionTitle sx={{ color: '#DC2626' }}>
                            <Warning className="warning-icon" sx={{ fontSize: 18 }} />
                            Emergency Warning
                        </SectionTitle>
                        <List dense disablePadding>
                            {content.emergency_warning.map((item, idx) => (
                                <Box key={idx} sx={{ py: 0.25 }}>
                                    <WarningText severity="error">• {item}</WarningText>
                                </Box>
                            ))}
                        </List>
                    </WarningBox>
                )}

                {content.disclaimer && <DisclaimerText>{content.disclaimer}</DisclaimerText>}
            </AssistantBubble>
        </MessageWrapper>
    );
}

function FollowUpQuestionsMessage({ content }) {
    return (
        <MessageWrapper>
            <AssistantBubble sx={{ maxWidth: '90%' }}>
                <Typography sx={{ fontWeight: 600, mb: 1.5, fontSize: '1rem' }}>
                    {content.title || content.summary || 'A few quick questions'}
                </Typography>
                <QuestionCard>
                    {content.questions?.map((q, idx) => (
                        <QuestionItem key={idx}>
                            <QuestionNumber>{idx + 1}</QuestionNumber>
                            <QuestionText>{q.text || q.question}</QuestionText>
                        </QuestionItem>
                    ))}
                    {content.optional_questions?.map((q, idx) => (
                        <QuestionItem key={`opt-${idx}`} sx={{ opacity: 0.8 }}>
                            <QuestionNumber sx={{ backgroundColor: '#9A9A9A' }}>+</QuestionNumber>
                            <OptionalQuestionText>{q.text || q.question}</OptionalQuestionText>
                        </QuestionItem>
                    ))}
                </QuestionCard>

                {content.red_flags_to_check?.length > 0 && (
                    <WarningBox severity="error">
                        <SectionTitle sx={{ color: '#EF4444', mb: 1 }}>
                            <Warning className="warning-icon" sx={{ fontSize: 18 }} />
                            Seek immediate help if you have:
                        </SectionTitle>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {content.red_flags_to_check.map((flag, idx) => (
                                <WarningText key={idx} severity="error">• {flag}</WarningText>
                            ))}
                        </Box>
                    </WarningBox>
                )}

                {content.note && <NoteText>{content.note}</NoteText>}
            </AssistantBubble>
        </MessageWrapper>
    );
}

function HealthcareListMessage({ content }) {
    const resourceLabel = content.resource_type === 'doctor' ? 'Doctors'
        : content.resource_type === 'hospital' ? 'Hospitals' : 'Healthcare Facilities';

    return (
        <MessageWrapper>
            <AssistantBubble sx={{ maxWidth: '90%' }}>
                <SectionTitle>
                    <LocalHospital sx={{ color: healthcareColors.primary.main }} />
                    {resourceLabel}{content.extracted_location && ` in ${content.extracted_location}`}
                </SectionTitle>

                {content.location_confirmed && (
                    <Chip
                        icon={<LocationOn sx={{ fontSize: 16 }} />}
                        label={content.extracted_location || 'Location detected'}
                        size="small"
                        sx={{ mb: 2, backgroundColor: '#E8F5E9', color: '#2E7D32' }}
                    />
                )}

                <List disablePadding>
                    {content.items?.map((item, idx) => (
                        <HealthcareListItem key={idx}>
                            <HealthcareItemName>{item.name}</HealthcareItemName>
                            {item.specialty && <Chip label={item.specialty} size="small" sx={{ mt: 0.5, fontSize: '0.7rem', height: 22 }} />}
                            {item.area && (
                                <HealthcareItemArea>
                                    <LocationOn sx={{ fontSize: 14, mr: 0.5 }} />{item.area}
                                </HealthcareItemArea>
                            )}
                            {item.description && <HealthcareItemDesc>{item.description}</HealthcareItemDesc>}
                        </HealthcareListItem>
                    ))}
                </List>

                {content.next_steps?.length > 0 && (
                    <NextStepsBox>
                        <NextStepsTitle>Next Steps:</NextStepsTitle>
                        {content.next_steps.map((step, idx) => (
                            <NextStepText key={idx}>• {step}</NextStepText>
                        ))}
                    </NextStepsBox>
                )}

                {content.note && <DisclaimerText>{content.note}</DisclaimerText>}
            </AssistantBubble>
        </MessageWrapper>
    );
}

function DiseaseInfoMessage({ content }) {
    return (
        <MessageWrapper>
            <AssistantBubble sx={{ maxWidth: '90%' }}>
                {content.disease && <DiseaseTitle>{content.disease}</DiseaseTitle>}
                {content.description && <DiseaseDescription>{content.description}</DiseaseDescription>}

                {content.causes?.length > 0 && (
                    <Box sx={{ mb: 2 }}>
                        <SectionTitle>Causes</SectionTitle>
                        <List dense disablePadding>
                            {content.causes.map((cause, idx) => (
                                <Box key={idx} sx={{ py: 0.25 }}>
                                    <CauseItem>• {cause}</CauseItem>
                                </Box>
                            ))}
                        </List>
                    </Box>
                )}

                {content.commonly_used_medicines?.length > 0 && (
                    <Box>
                        <SectionTitle>
                            <Medication sx={{ fontSize: 18, color: healthcareColors.primary.main }} />
                            Commonly Used Medicines
                        </SectionTitle>
                        <List dense disablePadding>
                            {content.commonly_used_medicines.map((med, idx) => (
                                <Box key={idx} sx={{ py: 0.5 }}>
                                    <MedicineItem>• {med.name || med}</MedicineItem>
                                </Box>
                            ))}
                        </List>
                        <DisclaimerText>
                            This is general information only. Please consult a doctor for medical advice.
                        </DisclaimerText>
                    </Box>
                )}
            </AssistantBubble>
        </MessageWrapper>
    );
}

export default function ChatMessage({ type, content, allMessages, onLocationAllowed, onOpenSettings, onSendMessage }) {
    const [locationDenied, setLocationDenied] = useState(false);
    const { emergencyDetails, isHydrated } = useUserDetails();

    if (type === 'user') {
        return <MessageWrapper isUser><UserBubble>{content}</UserBubble></MessageWrapper>;
    }

    if (type === 'error') {
        return (
            <MessageWrapper>
                <AssistantBubble>
                    <ErrorContent>
                        <ErrorOutline sx={{ fontSize: 20 }} />
                        <ErrorText>{content}</ErrorText>
                    </ErrorContent>
                </AssistantBubble>
            </MessageWrapper>
        );
    }

    if (type === 'location_request' || content?.type === 'LOCATION_REQUIRED') {
        const handleAllowLocation = () => {
            if (!navigator.geolocation) {
                alert('Geolocation is not supported by your browser');
                return;
            }
            navigator.geolocation.getCurrentPosition(
                (position) => onLocationAllowed?.({ lat: position.coords.latitude, lng: position.coords.longitude }),
                () => setLocationDenied(true)
            );
        };

        if (locationDenied) {
            return (
                <MessageWrapper>
                    <AssistantBubble>
                        <Typography>
                            I can still help! Please share your city or area name in the chat, and I'll find healthcare services near you.
                        </Typography>
                    </AssistantBubble>
                </MessageWrapper>
            );
        }

        return (
            <MessageWrapper>
                <AssistantBubble>
                    <LocationHeader>
                        <LocationOn sx={{ color: healthcareColors.primary.main }} />
                        <LocationText>{content?.message}</LocationText>
                    </LocationHeader>
                    <ActionButton
                        variant="contained"
                        startIcon={<LocationOn />}
                        onClick={handleAllowLocation}
                        sx={{ backgroundColor: healthcareColors.primary.main }}
                    >
                        Allow Location
                    </ActionButton>
                </AssistantBubble>
            </MessageWrapper>
        );
    }

    if (content?.type === 'download_report') {
        const handleDownload = () => generateHealthReport(extractReportData(allMessages));
        return (
            <MessageWrapper>
                <AssistantBubble>
                    <Typography sx={{ mb: 1.5 }}>Your health report is ready.</Typography>
                    <ActionButton variant="contained" onClick={handleDownload}>Download PDF Report</ActionButton>
                </AssistantBubble>
            </MessageWrapper>
        );
    }

    if (content?.type === 'emergency') {
        return <EmergencyMessageComponent content={content} emergencyDetails={emergencyDetails} isHydrated={isHydrated} onOpenSettings={onOpenSettings} />;
    }

    if (content?.type === 'emergency_clarification') {
        return (
            <MessageWrapper>
                <AssistantBubble sx={{
                    maxWidth: '90%',
                    border: '2px solid #F59E0B',
                    backgroundColor: '#FFFBEB'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                        <Warning sx={{ color: '#F59E0B', fontSize: 22 }} />
                        <Typography sx={{ fontWeight: 600, color: '#92400E' }}>
                            {content.message}
                        </Typography>
                    </Box>

                    <Typography sx={{ fontSize: '1rem', color: '#78350F', mb: 2 }}>
                        {content.clarification_question}
                    </Typography>

                    {content.quick_actions && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
                            {content.quick_actions.map((action, idx) => (
                                <Chip
                                    key={idx}
                                    label={action.label}
                                    onClick={() => {
                                        const messageText = action.action === 'confirm_emergency'
                                            ? 'Yes, I need immediate help'
                                            : 'No, I am just asking for information';
                                        if (onSendMessage) {
                                            onSendMessage(messageText);
                                        }
                                    }}
                                    sx={{
                                        cursor: 'pointer',
                                        py: 2,
                                        fontSize: '0.9rem',
                                        backgroundColor: action.action === 'confirm_emergency' ? '#FEE2E2' : '#ECFDF5',
                                        color: action.action === 'confirm_emergency' ? '#DC2626' : '#047857',
                                        border: `1px solid ${action.action === 'confirm_emergency' ? '#FECACA' : '#A7F3D0'}`,
                                        '&:hover': {
                                            backgroundColor: action.action === 'confirm_emergency' ? '#FECACA' : '#D1FAE5',
                                        }
                                    }}
                                />
                            ))}
                        </Box>
                    )}

                    {content.note && (
                        <Typography sx={{
                            fontSize: '0.8rem',
                            color: '#DC2626',
                            fontWeight: 500,
                            backgroundColor: '#FEF2F2',
                            p: 1,
                            borderRadius: 1
                        }}>
                            {content.note}
                        </Typography>
                    )}
                </AssistantBubble>
            </MessageWrapper>
        );
    }

    if (content?.type === 'error') {
        return (
            <MessageWrapper>
                <AssistantBubble sx={{ maxWidth: '90%', padding: '20px 24px' }}>
                    <WarningBox severity="warning" sx={{ mb: 0 }}>
                        <SectionTitle sx={{ color: '#D97706' }}>
                            <Warning className="warning-icon" sx={{ fontSize: 18 }} />
                            {content.topic || 'Response Error'}
                        </SectionTitle>
                        <Typography sx={{ fontSize: '0.9rem', mt: 1 }}>
                            {content.summary || 'Could not parse AI response. Please retry.'}
                        </Typography>
                    </WarningBox>
                </AssistantBubble>
            </MessageWrapper>
        );
    }

    if (content?.type === 'follow_up_questions') {
        return <FollowUpQuestionsMessage content={content} />;
    }

    if (content?.type === 'health_guidance') {
        return <HealthGuidanceMessage content={content} />;
    }

    if (content?.type === 'healthcare_list') {
        return <HealthcareListMessage content={content} />;
    }

    if (content?.type === 'topic_information') {
        return (
            <MessageWrapper>
                <AssistantBubble sx={{ maxWidth: '90%', padding: '20px 24px' }}>
                    {content.topic_title && (
                        <Typography sx={{
                            fontSize: '1.25rem',
                            fontWeight: 700,
                            color: '#3D3A36',
                            mb: 1.5,
                            borderBottom: '2px solid #7D8B6F',
                            pb: 1
                        }}>
                            {content.topic_title}
                        </Typography>
                    )}

                    {content.explanation && (
                        <Typography sx={{
                            color: '#5D574E',
                            lineHeight: 1.7,
                            mb: 2,
                            fontSize: '0.95rem'
                        }}>
                            {content.explanation}
                        </Typography>
                    )}

                    {content.key_points?.length > 0 && (
                        <Box sx={{
                            backgroundColor: '#F8F6F3',
                            borderRadius: 2,
                            p: 2,
                            mb: 2,
                            border: '1px solid #E8E3DB'
                        }}>
                            <Typography sx={{
                                fontWeight: 600,
                                color: '#4A4540',
                                mb: 1.5,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1
                            }}>
                                <CheckCircleOutline sx={{ fontSize: 18, color: '#7D8B6F' }} />
                                Key Points
                            </Typography>
                            <List dense disablePadding>
                                {content.key_points.map((point, idx) => (
                                    <Box key={idx} sx={{ display: 'flex', alignItems: 'flex-start', py: 0.5 }}>
                                        <Box sx={{
                                            width: 6,
                                            height: 6,
                                            borderRadius: '50%',
                                            backgroundColor: '#7D8B6F',
                                            mt: 1,
                                            mr: 1.5,
                                            flexShrink: 0
                                        }} />
                                        <Typography sx={{ color: '#5D574E', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                            {point}
                                        </Typography>
                                    </Box>
                                ))}
                            </List>
                        </Box>
                    )}

                    {content.next_actions?.length > 0 && (
                        <Box sx={{
                            backgroundColor: '#FFF8E1',
                            borderRadius: 2,
                            p: 2,
                            mb: 2,
                            border: '1px solid #FFE082'
                        }}>
                            <Typography sx={{
                                fontWeight: 600,
                                color: '#F57C00',
                                mb: 1,
                                fontSize: '0.9rem'
                            }}>
                                💡 What you can do next
                            </Typography>
                            {content.next_actions.map((action, idx) => (
                                <Typography key={idx} sx={{ fontSize: '0.85rem', color: '#5D574E', py: 0.25 }}>
                                    • {action}
                                </Typography>
                            ))}
                        </Box>
                    )}

                    {content.disclaimer && (
                        <Typography sx={{
                            fontSize: '0.8rem',
                            color: '#888',
                            fontStyle: 'italic',
                            pt: 1,
                            borderTop: '1px solid #E8E3DB'
                        }}>
                            {content.disclaimer}
                        </Typography>
                    )}
                </AssistantBubble>
            </MessageWrapper>
        );
    }

    if (content?.message || content?.type === 'fallback') {
        return (
            <MessageWrapper>
                <AssistantBubble>
                    <Typography>{content.message}</Typography>
                    {content.guidance && <FallbackGuidance>{content.guidance}</FallbackGuidance>}
                    {content.note && <FallbackNote>{content.note}</FallbackNote>}
                </AssistantBubble>
            </MessageWrapper>
        );
    }

    if (content?.response) {
        return (
            <MessageWrapper>
                <AssistantBubble dangerouslySetInnerHTML={{ __html: markdownToHTML(content.response) }} />
            </MessageWrapper>
        );
    }

    if (content?.disease || content?.description) {
        return <DiseaseInfoMessage content={content} />;
    }

    // Try to extract any displayable text from the response
    if (content && typeof content === 'object') {
        const displayText = content.summary || content.answer || content.text || content.message || content.explanation;
        if (displayText) {
            return (
                <MessageWrapper>
                    <AssistantBubble>
                        <Typography>{displayText}</Typography>
                    </AssistantBubble>
                </MessageWrapper>
            );
        }
    }

    // Handle string content directly
    if (content && typeof content === 'string') {
        return (
            <MessageWrapper>
                <AssistantBubble dangerouslySetInnerHTML={{ __html: markdownToHTML(content) }} />
            </MessageWrapper>
        );
    }

    return (
        <MessageWrapper>
            <AssistantBubble>
                <Typography>I'm sorry, I couldn't process that request. Please try asking about a specific health topic.</Typography>
            </AssistantBubble>
        </MessageWrapper>
    );
}
