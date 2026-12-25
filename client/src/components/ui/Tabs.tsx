


import { useId } from 'react';
import { motion, LayoutGroup } from 'motion/react';
import type { LucideIcon } from 'lucide-react';



interface TabItem<T extends string> {
  key: T;
  label: string;
  icon?: LucideIcon;
  disabled?: boolean;
}
interface TabsProps<T extends string> {
  tabs: TabItem<T>[];
  tab: T;
  onChange: (tab: T) => void;
  className?: string;
}
export default function Tabs<T extends string>({ tabs, tab, onChange, className = '' }: TabsProps<T>) {
  
    const id = useId();

    return (
        <LayoutGroup id={id}>
        <div className={`tabs ${className}`} role="tablist">
            {tabs.map(({ key, label, icon: Icon, disabled }) => (
            <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                disabled={disabled}
                className={`tab text text_body ${tab === key ? 'tab_active' : ''}`}
                onClick={() => onChange(key)}>
                {tab === key && (
                <motion.span
                    layoutId="tab_bg"
                    className="tab_bg"
                    aria-hidden="true"
                    initial={false}
                    transition={{
                    layout: {
                        type: 'spring',
                        stiffness: 350,
                        damping: 32,
                        mass: 0.8,
                    },
                    }}
                />
                )}

                {Icon && <Icon size={17} className="tab_icon" />}
                <span className="tab_label">{label}</span>
            </button>
            ))}
        </div>
        </LayoutGroup>
    );

}
