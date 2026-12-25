
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ServicePagination as Pagination } from '@/types/service';

interface Props {
  pagination: Pagination;
  onPage: (page: number) => void;
}

export default function ServicePagination({ pagination, onPage }: Props) {
  const { page, totalPages, hasPrevPage, hasNextPage, total, limit } =
    pagination;

  if (totalPages <= 1) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="categories_pagination">
      <span className="categories_pagination_info">
        {from}–{to} sur {total} services
      </span>

      <div className="categories_pagination_controls">
        <button
          type="button"
          className="categories_page_btn"
          disabled={!hasPrevPage}
          onClick={() => onPage(page - 1)}
          aria-label="Page précédente"
        >
          <ChevronLeft size={17} />
        </button>

        {Array.from({ length: totalPages }).map((_, i) => {
          const p = i + 1;
          const isActive = p === page;
          const show =
            p === 1 || p === totalPages || Math.abs(p - page) <= 1;

          if (!show) {
            if (p === 2 || p === totalPages - 1) {
              return (
                <span key={p} className="categories_page_dots">
                  …
                </span>
              );
            }
            return null;
          }

          return (
            <button
              key={p}
              type="button"
              className={`categories_page_btn ${
                isActive ? 'categories_page_btn_active' : ''
              }`}
              onClick={() => onPage(p)}
            >
              {p}
            </button>
          );
        })}

        <button
          type="button"
          className="categories_page_btn"
          disabled={!hasNextPage}
          onClick={() => onPage(page + 1)}
          aria-label="Page suivante"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
}