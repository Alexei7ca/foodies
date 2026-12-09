import clsx from 'clsx';
import css from './pagination.module.css';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className={css.pagination} aria-label="Recipes pagination">
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          className={clsx(css.pageBtn, page === currentPage && css.active)}
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </button>
      ))}
    </nav>
  );
};

export default Pagination;
