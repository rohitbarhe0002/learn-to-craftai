import { IconButton, styled, alpha } from '@mui/material';
import { PanelListItem, PanelListText } from '../shared/PanelStyles';

export const HistoryItem = styled(PanelListItem)({
  paddingRight: 12,
  '&:hover .delete-btn': {
    opacity: 1,
  },
});

export const HistoryText = styled(PanelListText)({
  '& .MuiListItemText-primary': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  '& .MuiListItemText-secondary': {
    fontSize: '0.7rem',
  },
});

export const DeleteButton = styled(IconButton)({
  opacity: 0,
  transition: 'opacity 0.2s ease',
  padding: 6,
  '&:hover': {
    backgroundColor: alpha('#EF4444', 0.1),
    color: '#EF4444',
  },
});
