

import type { ReactNode } from 'react' ;
import { CardDate } from '@/components/cards';

interface FlexCardBodyProps {
  title: string;
  date?: string;
  description?: string | null;
}

export function FlexCardBody({ title, date, description }: FlexCardBodyProps) {
  return (
    <div className="flex_card_body">
      <div className="flex_card_top">
        <div className="text text_body fw_medium text_limit_1">{title}</div>
        {date && (<CardDate date={date} />)}
      </div>
      {description && (<div className="text fs_sm text_limit_1">{description}</div>)}
    </div>
  );
}