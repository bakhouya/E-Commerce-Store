

import { Store, Mail, Share2, Truck, Wrench, Image as ImageIcon } from 'lucide-react';
import { motion, LayoutGroup } from 'motion/react';
import Tabs from '@/components/ui/Tabs';

export type SettingsTabKey = | 'general' | 'contact' | 'social' | 'shipping' | 'maintenance' | 'branding';

interface Tab {
  key: SettingsTabKey;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
}
const tabs: Tab[] = [
  { key: 'general', label: 'Général', icon: Store },
  { key: 'contact', label: 'Contact', icon: Mail },
  { key: 'social', label: 'Réseaux sociaux', icon: Share2 },
  { key: 'shipping', label: 'Livraison', icon: Truck },
  { key: 'maintenance', label: 'Maintenance', icon: Wrench },
  { key: 'branding', label: 'Branding', icon: ImageIcon },
];
interface Props {
  tab: SettingsTabKey;
  onChange: (tab: SettingsTabKey) => void;
}

export default function SettingsTabs({ tab, onChange }: Props) {
  return (
    <Tabs
        tabs={tabs}
        tab={tab}
        onChange={onChange}
    />
  );
}