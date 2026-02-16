'use client';

import { InputAdornment } from '@mui/material';
import { Search } from '../../icons';
import { useTopicsPanel } from '../../hooks/useTopicsPanel';
import {
    PanelContainer,
    PanelHeader,
    PanelTitle,
    PanelSearchField,
    PanelList,
    PanelListIcon,
    PanelListText,
    PANEL_COLORS,
} from '../shared/PanelStyles';
import { TopicItem } from './TopicsPanel.styles';

function TopicsPanel({ selectedTopic, onTopicSelect, onTopicMessage }) {
    const {
        searchQuery,
        filteredTopics,
        handleTopicClick,
        handleSearchChange,
    } = useTopicsPanel({ onTopicSelect, onTopicMessage });

    return (
        <PanelContainer>
            <PanelHeader>
                <PanelTitle>Topics</PanelTitle>
                <PanelSearchField
                    fullWidth
                    placeholder="Search health topics..."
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

            <PanelList>
                {filteredTopics.map((topic) => {
                    const Icon = topic.icon;
                    const isSelected = selectedTopic === topic.id;

                    return (
                        <TopicItem
                            key={topic.id}
                            selected={isSelected}
                            onClick={() => handleTopicClick(topic)}
                        >
                            <PanelListIcon>
                                <Icon sx={{ fontSize: 22 }} />
                            </PanelListIcon>
                            <PanelListText
                                primary={topic.name}
                                secondary={topic.description}
                            />
                        </TopicItem>
                    );
                })}
            </PanelList>
        </PanelContainer>
    );
}

export default TopicsPanel;
