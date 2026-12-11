import css from './loader.module.css';

interface LoaderProps {
  label?: string;
  className?: string;
}

export function Loader({ label = 'Loading...', className }: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={className ? `${css.loader} ${className}` : `container ${css.loader}`}
    >
      <span className={css.spinner} aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </div>
  );
}
