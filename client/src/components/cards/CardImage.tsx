

import { Image as ImageIcon } from 'lucide-react';

interface CardImageProps {
  src?: string | null;
  alt?: string;
  icon?: React.ComponentType<{ size?: number }>;
  size?: number;
}

export function CardImage({src,alt = '',icon: Icon = ImageIcon,size = 22}: CardImageProps) {

    return (
        <div className="flex_card_img">
        {src ? <img src={src} alt={alt} /> : <Icon size={size} />}
        </div>
    );
    
}