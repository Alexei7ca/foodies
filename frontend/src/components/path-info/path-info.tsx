import { Link } from 'react-router-dom';
import css from './path-info.module.css';

interface PathInfoProps {
  title: string;
}

const PathInfo = ({ title }: PathInfoProps) => {
  return (
    <nav className={css.breadcrumbs}>
      <Link to="/" className={css.link}>
        Home
      </Link>
      <span>/</span>
      <span className={css.current}>{title}</span>
    </nav>
  );
};

export default PathInfo;
