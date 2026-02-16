'use client';

import { memo } from 'react';
import { Tooltip } from '@mui/material';
import { NAV_ITEMS, BOTTOM_NAV_ITEMS } from './IconSidebar.constants';
import {
    SidebarContainer,
    LogoBox,
    LogoText,
    NavContainer,
    NavIconButton,
    BottomContainer,
    UserAvatar,
} from './IconSidebar.styles';

const NavItem = memo(function NavItem({ item, isActive, onClick }) {
    const Icon = isActive ? item.activeIcon : item.icon;

    return (
        <Tooltip title={item.label} placement="right" arrow>
            <NavIconButton
                active={isActive}
                onClick={onClick}
                aria-label={item.label}
            >
                <Icon sx={{ fontSize: 24 }} />
            </NavIconButton>
        </Tooltip>
    );
});

function IconSidebar({ activeNav = 'topics', onNavChange, onSettingsClick }) {
    const handleNavClick = (id) => {
        if (id === 'settings') {
            onSettingsClick?.();
            return;
        }
        onNavChange?.(id);
    };

    return (
        <SidebarContainer>
            <LogoBox aria-label="Home">
                <LogoText>H+</LogoText>
            </LogoBox>

            <NavContainer>
                {NAV_ITEMS.map((item) => (
                    <NavItem
                        key={item.id}
                        item={item}
                        isActive={activeNav === item.id}
                        onClick={() => handleNavClick(item.id)}
                    />
                ))}
            </NavContainer>

            <BottomContainer>
                {BOTTOM_NAV_ITEMS.map((item) => (
                    <NavItem
                        key={item.id}
                        item={item}
                        isActive={activeNav === item.id}
                        onClick={() => handleNavClick(item.id)}
                    />
                ))}

                <Tooltip title="Account" placement="right" arrow>
                    <UserAvatar aria-label="User account">U</UserAvatar>
                </Tooltip>
            </BottomContainer>
        </SidebarContainer>
    );
}

export default IconSidebar;
