import { Link } from 'react-router-dom';
import clsx from 'clsx';
import css from './logo.module.css';

interface LogoProps {
  variant?: 'light' | 'dark';
  className?: string;
  onClick?: () => void;
}

const Logo = ({ variant = 'light', className, onClick }: LogoProps) => {
  return (
    <Link
      to="/"
      className={clsx(css.logo, css[variant], className)}
      aria-label="Foodies home"
      onClick={onClick}
    >
      foodies
    </Link>
  );
};

export default Logo;
