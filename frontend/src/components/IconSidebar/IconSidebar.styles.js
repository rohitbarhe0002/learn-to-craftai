import { Box, IconButton, Avatar, styled } from '@mui/material';
import { healthcareColors } from '../../theme';

export const SIDEBAR_COLORS = {
  background: '#1E1E1E',
  iconInactive: 'rgba(255, 255, 255, 0.5)',
  iconActive: '#FFFFFF',
  activeBg: 'rgba(125, 139, 111, 0.3)',
  hoverBg: 'rgba(255, 255, 255, 0.08)',
  activeHoverBg: 'rgba(125, 139, 111, 0.4)',
};

export const SidebarContainer = styled(Box)({
  width: 72,
  minWidth: 72,
  height: '100vh',
  backgroundColor: SIDEBAR_COLORS.background,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '24px 0',
});

export const LogoBox = styled(Box)({
  width: 44,
  height: 44,
  borderRadius: 12,
  background: 'linear-gradient(135deg, #7D8B6F 0%, #6B7B5F 100%)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 32,
  cursor: 'pointer',
  transition: 'transform 0.2s ease',
  '&:hover': {
    transform: 'scale(1.05)',
  },
});

export const LogoText = styled('span')({
  color: '#FFFFFF',
  fontWeight: 700,
  fontSize: '1.1rem',
});

export const NavContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 8,
  flex: 1,
});

export const NavIconButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
  width: 48,
  height: 48,
  borderRadius: 14,
  color: active ? SIDEBAR_COLORS.iconActive : SIDEBAR_COLORS.iconInactive,
  backgroundColor: active ? SIDEBAR_COLORS.activeBg : 'transparent',
  transition: 'all 0.2s ease',
  '&:hover': {
    backgroundColor: active ? SIDEBAR_COLORS.activeHoverBg : SIDEBAR_COLORS.hoverBg,
    color: SIDEBAR_COLORS.iconActive,
  },
}));

export const BottomContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 16,
});

export const UserAvatar = styled(Avatar)({
  width: 40,
  height: 40,
  backgroundColor: healthcareColors.primary.main,
  cursor: 'pointer',
  transition: 'transform 0.2s ease',
  '&:hover': {
    transform: 'scale(1.05)',
  },
});
