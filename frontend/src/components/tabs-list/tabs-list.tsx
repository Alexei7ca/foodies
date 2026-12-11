import clsx from 'clsx';
import css from './tabs-list.module.css';

interface TabsListProps {
  tabs: { id: string; label: string }[];
  activeId: string;
  onChange: (id: string) => void;
}

export function TabsList({ tabs, activeId, onChange }: TabsListProps) {
  return (
    <div className={css.wrapper}>
      <div className={css.tabs} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeId}
            className={clsx(css.tab, tab.id === activeId && css.active)}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
