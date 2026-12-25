

import { Pencil, Trash2, Image as ImageIcon, Wrench } from 'lucide-react';
import type { Service } from '@/types/service';
import {
  FlexCard,
  FlexCardBody,
  CardImage,
  CardStatus,
  CardActions,
} from '@/components/cards';
import { EmptyState, LoadingState } from '@/components/ui';

interface Props {
  services: Service[];
  loading?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function ServicesList({
  services,
  loading,
  onEdit,
  onDelete,
}: Props) {
  if (loading) {
    return (
      <div className="flex_cards">
        <LoadingState count={10} />
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title="Aucun service trouvé"
        description="Ajoutez votre premier service pour commencer à le proposer à vos clients."
      />
    );
  }

  return (
    <div className="flex_cards">
      {services.map((srv) => (
        <FlexCard key={srv._id}>
          <CardImage src={srv.image} alt={srv.title} icon={Wrench} />

          <FlexCardBody
            title={srv.title}
            date={srv.createdAt}
            description={srv.description}
          />

          <CardActions
            status={<CardStatus active={srv.is_active} />}
            actions={[
              {
                icon: <Pencil size={16} className="text text_body" />,
                onClick: () => onEdit?.(srv._id),
                title: 'Modifier',
              },
              {
                icon: (
                  <Trash2 size={16} className="text text_body text_white" />
                ),
                onClick: () => onDelete?.(srv._id),
                title: 'Supprimer',
                variant: 'danger',
              },
            ]}
          />
        </FlexCard>
      ))}
    </div>
  );
}

