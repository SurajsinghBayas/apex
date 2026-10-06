import { useTranslation } from 'react-i18next';
import { type SidebarTab } from '@/store/store';
import { type AccentColorName } from '@/design/tokens';
import { Icon, type IconName } from './Icon';

const TABS: { key: SidebarTab; labelKey: string; icon: IconName }[] = [
  { key: 'terminal', labelKey: 'sidebar.terminal', icon: 'terminal' },
  { key: 'git',      labelKey: 'sidebar.git',      icon: 'code' },
  { key: 'messages', labelKey: 'sidebar.messages', icon: 'bell' },
  { key: 'traces',   labelKey: 'sidebar.traces',   icon: 'web' }
];

export interface SidebarTabsProps {
  current: SidebarTab;
  accent: AccentColorName;
  onChange: (tab: SidebarTab) => void;
}

export function SidebarTabs({ current, onChange }: SidebarTabsProps) {
  const { t } = useTranslation();
  return (
    <div style={{
      display: 'flex',
      gap: 0,
      background: 'var(--apex-cream-100)',
      borderBottom: '1px solid var(--apex-cream-300)',
      flexShrink: 0
    }}>
      {TABS.map(tab => {
        const active = current === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => onChange(tab.key)}
            style={{
              flex: 1,
              height: 34,
              padding: '0 8px',
              border: 'none',
              cursor: 'pointer',
              background: 'transparent',
              borderBottom: active ? '2px solid var(--apex-lemon)' : '2px solid transparent',
              marginBottom: -1,
              fontFamily: 'var(--apex-font-ui)',
              fontWeight: active ? 600 : 400,
              fontSize: 12,
              lineHeight: '20px',
              color: active ? 'var(--apex-lemon)' : 'var(--apex-ink-500)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              transition: 'color 120ms ease, border-color 120ms ease'
            }}
          >
            <Icon name={tab.icon} /> {t(tab.labelKey)}
          </button>
        );
      })}
    </div>
  );
}
