import { styled } from '@mui/material';
import { PanelListItem } from '../shared/PanelStyles';

export const TopicItem = styled(PanelListItem)({
  '&:hover': {
    transform: 'translateX(4px)',
  },
});
