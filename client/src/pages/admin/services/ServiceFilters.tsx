

import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { ServiceFilters } from '@/types/service';
import { Can } from '@/components/auth/Can';
import FilterSearch from '@/components/filters/FilterSearch';
import FilterTabs, { type FilterTabOption } from '@/components/filters/FilterTabs';

interface Props {
  filters: ServiceFilters;
  onChange: (filters: ServiceFilters) => void;
  onReset: () => void;
  onCreate: () => void;
}

type StatusValue = 'all' | 'active' | 'inactive';

const STATUS_OPTIONS: FilterTabOption<StatusValue>[] = [
  { value: 'all', label: 'Tous' },
  { value: 'active', label: 'Actives' },
  { value: 'inactive', label: 'Inactives' },
];

export default function ServiceFiltersBar({
  filters,
  onChange,
  onReset,
  onCreate,
}: Props) {
  const [search, setSearch] = useState(filters.search ?? '');

  const currentStatus: StatusValue =
    filters.is_active === true
      ? 'active'
      : filters.is_active === false
        ? 'inactive'
        : 'all';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onChange({ ...filters, search: search.trim() || undefined, page: 1 });
  };

  const handleStatus = (value: StatusValue) => {
    onChange({
      ...filters,
      is_active: value === 'all' ? undefined : value === 'active',
      page: 1,
    });
  };

  const hasFilters =
    filters.search || filters.is_active !== undefined || filters.page !== 1;

  return (
    <form className="filters_bar" onSubmit={handleSearch}>
      <Can permission="service:create">
        <button
          type="button"
          className="btn btn_md btn_primary btn_glow radius_large"
          onClick={onCreate}
        >
          <span className="text text_body text_white">Ajouter Nouveau</span>
        </button>
      </Can>

      <FilterSearch
        value={search}
        onChange={setSearch}
        placeholder="Rechercher un service..."
        ariaLabel="Rechercher un service"
        onClear={() =>
          onChange({ ...filters, search: undefined, page: 1 })
        }
      />

      <FilterTabs<StatusValue>
        options={STATUS_OPTIONS}
        value={currentStatus}
        onChange={handleStatus}
        ariaLabel="Filtrer par statut"
      />

      {hasFilters && (
        <button
          type="button"
          className="btn btn_md bg_hover border_hover btn_glow radius_large"
          onClick={() => {
            setSearch('');
            onReset();
          }}
        >
          <RefreshCw size={15} className="text_body" />
          <span className="text_body">Réinitialiser</span>
        </button>
      )}
    </form>
  );
}