


import { Search, X } from 'lucide-react';

interface FilterSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

export default function FilterSearch({ value, onChange, placeholder = 'Rechercher...', onClear, ariaLabel = 'Rechercher', disabled = false, className = '' }: FilterSearchProps) {
    const handleClear = () => { onChange(''); onClear?.(); };

    return (
        <div className={`filters_search ${className}`}>
        <Search size={17} strokeWidth={1.8} className="filters_search_icon" aria-hidden="true"/>

        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={ariaLabel} disabled={disabled} className="filters_search_input"/>

        {value && !disabled && (
            <button type="button" className="filters_search_clear" onClick={handleClear} aria-label="Effacer la recherche">
            <X size={15} strokeWidth={2} />
            </button>
        )}
        </div>
    );
}
