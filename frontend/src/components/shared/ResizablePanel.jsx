'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Box, styled } from '@mui/material';
import { PANEL_COLORS } from './PanelStyles';
import { isClient } from '../../config';

const DEFAULT_WIDTH = 280;
const MIN_WIDTH = 200;
const MAX_WIDTH = 720;
const STORAGE_KEY = 'healthchat_panel_width';

function getSavedWidth() {
    if (!isClient()) return DEFAULT_WIDTH;
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const width = parseInt(saved, 10);
            if (width >= MIN_WIDTH && width <= MAX_WIDTH) {
                return width;
            }
        }
    } catch {
    }
    return DEFAULT_WIDTH;
}

function saveWidth(width) {
    if (!isClient()) return;
    try {
        localStorage.setItem(STORAGE_KEY, String(width));
    } catch {
    }
}

const ResizeHandle = styled(Box, {
    shouldForwardProp: (prop) => prop !== 'isDragging',
})(({ isDragging }) => ({
    position: 'absolute',
    right: -3,
    top: 0,
    bottom: 0,
    width: 6,
    cursor: 'col-resize',
    backgroundColor: isDragging ? PANEL_COLORS.inputHover : 'transparent',
    transition: isDragging ? 'none' : 'background-color 0.15s ease',
    zIndex: 100,
    '&:hover': {
        backgroundColor: PANEL_COLORS.inputHover,
    },
    '&::after': {
        content: '""',
        position: 'absolute',
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        width: 3,
        height: 32,
        borderRadius: 2,
        backgroundColor: isDragging ? PANEL_COLORS.scrollThumb : 'transparent',
        transition: 'background-color 0.15s ease',
    },
    '&:hover::after': {
        backgroundColor: PANEL_COLORS.scrollThumb,
    },
}));

const PanelWrapper = styled(Box)({
    width: '100%',
    height: '100%',
    backgroundColor: PANEL_COLORS.background,
    borderRight: `1px solid ${PANEL_COLORS.border}`,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
});

export default function ResizablePanel({ children }) {
    const [width, setWidth] = useState(DEFAULT_WIDTH);
    const [isDragging, setIsDragging] = useState(false);
    const [isHydrated, setIsHydrated] = useState(false);
    const containerRef = useRef(null);
    const startXRef = useRef(0);
    const startWidthRef = useRef(0);

    useEffect(() => {
        setWidth(getSavedWidth());
        setIsHydrated(true);
    }, []);

    const handleMouseDown = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
        startXRef.current = e.clientX;
        startWidthRef.current = width;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    }, [width]);

    const handleMouseMove = useCallback((e) => {
        if (!isDragging) return;

        const delta = e.clientX - startXRef.current;
        const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidthRef.current + delta));
        setWidth(newWidth);
    }, [isDragging]);

    const handleMouseUp = useCallback(() => {
        if (isDragging) {
            setIsDragging(false);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            saveWidth(width);
        }
    }, [isDragging, width]);

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            return () => {
                window.removeEventListener('mousemove', handleMouseMove);
                window.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging, handleMouseMove, handleMouseUp]);

    const displayWidth = isHydrated ? width : DEFAULT_WIDTH;

    return (
        <Box
            ref={containerRef}
            sx={{
                position: 'relative',
                width: displayWidth,
                minWidth: displayWidth,
                maxWidth: displayWidth,
                height: '100vh',
                flexShrink: 0,
            }}
        >
            <PanelWrapper>
                {children}
            </PanelWrapper>
            <ResizeHandle
                isDragging={isDragging}
                onMouseDown={handleMouseDown}
                title="Drag to resize"
            />
        </Box>
    );
}

