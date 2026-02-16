'use client';

import { Suspense } from 'react';
import {
    Typography,
    InputAdornment,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import { Search, ChatBubbleOutline, DeleteOutline } from '../../icons';
import { healthcareColors } from '../../theme';
import { useHistoryPanel, formatRelativeDate } from '../../hooks/useHistoryPanel';
import {
    PanelContainer,
    PanelHeader,
    PanelTitle,
    PanelSearchField,
    PanelList,
    PanelListIcon,
    PanelEmptyState,
    PanelLoadingState,
    PANEL_COLORS,
} from '../shared/PanelStyles';
import { HistoryItem, HistoryText, DeleteButton } from './HistoryPanel.styles';

function DeleteConfirmationDialog({ open, onClose, onConfirm, isDeleting }) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    minWidth: 340,
                    p: 1,
                },
            }}
        >
            <DialogTitle sx={{ pb: 1, fontWeight: 600, color: '#1a1a1a' }}>
                Delete Conversation?
            </DialogTitle>
            <DialogContent>
                <DialogContentText sx={{ color: '#6B6B6B', fontSize: '0.9rem' }}>
                    This conversation will be permanently deleted. This action cannot be undone.
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
                <Button
                    onClick={onClose}
                    disabled={isDeleting}
                    sx={{
                        color: '#6B6B6B',
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': { backgroundColor: '#f5f5f5' },
                    }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={onConfirm}
                    disabled={isDeleting}
                    variant="contained"
                    sx={{
                        backgroundColor: '#EF4444',
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': { backgroundColor: '#DC2626' },
                        minWidth: 80,
                    }}
                >
                    {isDeleting ? <CircularProgress size={20} color="inherit" /> : 'Delete'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

function HistoryPanelContent({ selectedConversationId, onSelectConversation }) {
    const {
        searchQuery,
        filteredConversations,
        handleConversationClick,
        handleDeleteClick,
        handleDeleteConfirm,
        handleDeleteCancel,
        handleSearchChange,
        deleteConfirmation,
        isDeleting,
    } = useHistoryPanel({ selectedConversationId, onSelectConversation });

    return (
        <>
            <PanelContainer>
                <PanelHeader>
                    <PanelTitle>History</PanelTitle>
                    <PanelSearchField
                        fullWidth
                        placeholder="Search conversations..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search sx={{ color: PANEL_COLORS.textMuted, fontSize: 20 }} />
                                </InputAdornment>
                            ),
                        }}
                        size="small"
                    />
                </PanelHeader>

                {filteredConversations.length === 0 ? (
                    <PanelEmptyState>
                        <ChatBubbleOutline sx={{ fontSize: 48, color: PANEL_COLORS.inputHover, mb: 2 }} />
                        <Typography sx={{ fontSize: '0.95rem', fontWeight: 500, color: '#6B6B6B', mb: 0.5 }}>
                            {searchQuery ? 'No results found' : 'No conversations yet'}
                        </Typography>
                        <Typography sx={{ fontSize: '0.8rem', color: PANEL_COLORS.textMuted }}>
                            {searchQuery ? 'Try a different search' : 'Start chatting to see history'}
                        </Typography>
                    </PanelEmptyState>
                ) : (
                    <PanelList>
                        {filteredConversations.map((conversation) => (
                            <HistoryItem
                                key={conversation.id}
                                selected={selectedConversationId === conversation.id}
                                onClick={() => handleConversationClick(conversation)}
                            >
                                <PanelListIcon sx={{ minWidth: 36 }}>
                                    <ChatBubbleOutline sx={{ fontSize: 20 }} />
                                </PanelListIcon>
                                <HistoryText
                                    primary={conversation.title || 'New Conversation'}
                                    secondary={formatRelativeDate(conversation.created_at)}
                                />
                                <DeleteButton
                                    className="delete-btn"
                                    size="small"
                                    onClick={(e) => handleDeleteClick(e, conversation.id)}
                                    aria-label="Delete conversation"
                                >
                                    <DeleteOutline sx={{ fontSize: 18 }} />
                                </DeleteButton>
                            </HistoryItem>
                        ))}
                    </PanelList>
                )}
            </PanelContainer>

            <DeleteConfirmationDialog
                open={deleteConfirmation.open}
                onClose={handleDeleteCancel}
                onConfirm={handleDeleteConfirm}
                isDeleting={isDeleting}
            />
        </>
    );
}

function HistoryPanelLoading() {
    return (
        <PanelContainer>
            <PanelHeader>
                <PanelTitle>History</PanelTitle>
            </PanelHeader>
            <PanelLoadingState>
                <CircularProgress size={28} sx={{ color: healthcareColors.primary.main }} />
            </PanelLoadingState>
        </PanelContainer>
    );
}

function HistoryPanel({ selectedConversationId, onSelectConversation }) {
    return (
        <Suspense fallback={<HistoryPanelLoading />}>
            <HistoryPanelContent
                selectedConversationId={selectedConversationId}
                onSelectConversation={onSelectConversation}
            />
        </Suspense>
    );
}

export default HistoryPanel;
