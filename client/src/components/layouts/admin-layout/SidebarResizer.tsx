

import { useSidebarResize } from '@/hooks/includes/useSidebarResize';

interface Props { disabled?: boolean;}
export const SidebarResizer = ({ disabled = false }: Props) => {
  const { onMouseDown } = useSidebarResize();

  if (disabled) return null;

  return (
    <div
      className="sidebar_resizer"
      onMouseDown={onMouseDown}
      role="separator"
      aria-orientation="vertical"
      aria-label="Redimensionner la barre latérale"
    />
  );

};