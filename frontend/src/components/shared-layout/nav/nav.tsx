import clsx from 'clsx';
import css from './nav.module.css';
import { NavLink } from 'react-router-dom';

interface NavProps {
  variant?: 'dark' | 'light';
  isMobile?: boolean;
  onNavigate?: () => void;
}

const Nav = ({ variant = 'light', isMobile = false, onNavigate }: NavProps) => {
  const getLinkClass = ({ isActive }: { isActive: boolean }) =>
    clsx(css.link, css[variant], isMobile && css.mobileLink, isActive && css.active);

  return (
    <ul className={clsx(css.list, isMobile && css.mobileList)}>
      <li>
        <NavLink to="/" end className={getLinkClass} onClick={onNavigate}>
          Home
        </NavLink>
      </li>

      <li>
        <NavLink to="/recipe/add" className={getLinkClass} onClick={onNavigate}>
          Add recipe
        </NavLink>
      </li>
    </ul>
  );
};
export default Nav;
