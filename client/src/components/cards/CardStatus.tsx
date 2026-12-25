


interface CardStatusProps {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}

export function CardStatus({ active, activeLabel = 'Actif', inactiveLabel = 'Inactif'}: CardStatusProps) {
    return (
        <div
        className={`status_field btn btn_sm radius_large ${
            active ? 'active' : 'desactive'
        }`}
        >
        {active ? activeLabel : inactiveLabel}
        </div>
    );
}