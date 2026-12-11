import { Link } from 'react-router-dom';
import css from './path-info.module.css';

interface PathInfoProps {
  title: string;
  homeLabel?: string;
}

export function PathInfo({ title, homeLabel = 'Home' }: PathInfoProps) {
  return (
    <nav className={css.path} aria-label="Breadcrumb">
      <Link className={css.link} to="/">
        {homeLabel}
      </Link>
      <span className={css.separator} aria-hidden="true">
        /
      </span>
      <span className={css.current} aria-current="page">
        {title}
      </span>
    </nav>
  );
}
