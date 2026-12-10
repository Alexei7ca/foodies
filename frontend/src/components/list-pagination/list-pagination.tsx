import Pagination from '../pagination';
import css from './list-pagination.module.css';

interface ListPaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export function ListPagination({ page, totalPages, onChange }: ListPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className={css.wrapper}>
      <Pagination currentPage={page} totalPages={totalPages} onPageChange={onChange} />
    </div>
  );
}
