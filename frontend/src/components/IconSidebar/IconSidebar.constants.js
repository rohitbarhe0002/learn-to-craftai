import {
  AddCommentOutlined,
  AddComment,
  TopicOutlined,
  Topic,
  HistoryOutlined,
  History,
  InsightsOutlined,
  Insights,
  NotificationsOutlined,
  Notifications,
  BiotechOutlined,
  Biotech,
  PersonOutlineOutlined,
  Person,
  SettingsOutlined,
  Settings,
} from '../../icons';

export const NAV_ITEMS = [
  { id: 'new_chat', label: 'New Chat', icon: AddCommentOutlined, activeIcon: AddComment },
  { id: 'topics', label: 'Topics', icon: TopicOutlined, activeIcon: Topic },
  { id: 'history', label: 'History', icon: HistoryOutlined, activeIcon: History },
  { id: 'insight', label: 'Insight', icon: InsightsOutlined, activeIcon: Insights },
  { id: 'reminder', label: 'Reminder', icon: NotificationsOutlined, activeIcon: Notifications },
  { id: 'report_analyzer', label: 'Report Analyzer', icon: BiotechOutlined, activeIcon: Biotech },
];

export const BOTTOM_NAV_ITEMS = [
  { id: 'profile', label: 'Profile', icon: PersonOutlineOutlined, activeIcon: Person },
  { id: 'settings', label: 'Settings', icon: SettingsOutlined, activeIcon: Settings },
];
