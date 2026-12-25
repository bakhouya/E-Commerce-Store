import { Pencil, Trash2, Image as ImageIcon } from 'lucide-react';
import type { Category } from '@/types/category';
import { FlexCard, FlexCardBody, CardImage, CardStatus, CardActions } from '@/components/cards';
import { EmptyState, LoadingState } from '@/components/ui';


interface Props {
    categories: Category[];
    loading?: boolean;
    onEdit?: (id: string) => void;
    onDelete?: (id: string) => void;
}

export default function CategoriesList({ categories, loading, onEdit, onDelete }: Props) {
 
    if (loading) { return (<div className="flex_cards"> <LoadingState count={10} /> </div>); }

    if (categories.length === 0) {
        return (
            <EmptyState
                icon={ImageIcon}
                title="Aucune catégorie trouvée"
                description="Ajoutez votre première catégorie pour commencer à organiser vos produits."
            />
        );
    }

    return (
        <div className="flex_cards">
        {categories.map((cat) => (
            <FlexCard key={cat._id}>
            <CardImage src={cat.image} alt={cat.title} />

            <FlexCardBody title={cat.title} date={cat.createdAt} description={cat.description}/>

            <CardActions
                status={<CardStatus active={cat.is_active} />}
                actions={[
                    {icon: <Pencil size={16} className="text text_body" />, onClick: () => onEdit?.(cat._id), title: 'Modifier' },
                    {icon: ( <Trash2 size={16} className="text text_body text_white" /> ), onClick: () => onDelete?.(cat._id), title: 'Supprimer', variant: 'danger' },
                ]}
            />
            </FlexCard>
        ))}
        </div>
    );

}