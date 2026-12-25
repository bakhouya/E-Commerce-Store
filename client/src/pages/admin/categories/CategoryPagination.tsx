

import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CategoryPagination as Pagination } from '@/types/category';

interface Props {
  pagination: Pagination;
  onPage: (page: number) => void;
}

export default function CategoryPagination({ pagination, onPage }: Props) {
  const { page, totalPages, hasPrevPage, hasNextPage, total, limit } =
    pagination;

  if (totalPages <= 1) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="pagination">

      <div className="text fs_base"> {from} -  {to}   sur  {total}  catégories </div>

      <div className="pagination_controls">

        <button
          type="button"
          className="btn btn_icon btn_md radius_large bg_hover border_hover"
          disabled={!hasPrevPage}
          onClick={() => onPage(page - 1)}
          aria-label="Page précédente">
          <ChevronLeft size={17} className="text text_body"/>
        </button>

        {Array.from({ length: totalPages }).map((_, i) => {
            const p = i + 1;
            const isActive = p === page;
            const show = p === 1 || p === totalPages || Math.abs(p - page) <= 1;

          if (!show) {
                if (p === 2 || p === totalPages - 1) {
                return ( <span key={p} className="categories_page_dots"> … </span>);
                }
                return null;
          }

          return (
            <button
                key={p}
                type="button"
                className={`btn btn_icon btn_md radius_large bg_hover border_hover ${isActive ? 'active_controle' : ''}`}
                onClick={() => onPage(p)}>
                <span className="text text_body"> {p} </span>
            </button>
          );
        })}

        <button
          type="button"
          className="btn btn_icon btn_md radius_large bg_hover border_hover"
          disabled={!hasNextPage}
          onClick={() => onPage(page + 1)}
          aria-label="Page suivante">
          <ChevronRight size={17} className="text text_body"/>
        </button>

      </div>
    </div>
  );
}