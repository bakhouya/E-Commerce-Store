


import { UserRound, KeyRound } from 'lucide-react';
import { motion } from 'motion/react';
import Tabs from '@/components/ui/Tabs';

export type ProfileTabKey = 'profile' | 'password';

interface Tab {
  key: ProfileTabKey;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
}
const tabs: Tab[] = [
  { key: 'profile', label: 'Modifier le profil', icon: UserRound },
  { key: 'password', label: 'Mot de passe', icon: KeyRound },
];
interface Props {
  tab: ProfileTabKey;
  onChange: (tab: ProfileTabKey) => void;
}

export default function ProfileTabs({ tab, onChange }: Props) {
  return (
     <Tabs
        tabs={tabs}
        tab={tab}
        onChange={onChange}
    />
  );
}