

interface CardDateProps {
    date: string | Date;
    locale?: string;
}

export function CardDate({ date, locale = 'fr-FR' }: CardDateProps) {
    return (
        <span className="text fs_xs text_muted">
            {new Date(date).toLocaleDateString(locale, {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })}
        </span>
    );
}