import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { useAppDispatch } from '../../../hooks/redux-hooks';
import { openAuthModal } from '../../../redux/ui/ui-slice';
import css from './user-bar.module.css';
import { Icon } from '../../icon/icon.tsx';

interface UserBarProps {
  user: {
    id: string;
    name: string;
    avatar: string | null;
  };
}

const UserBar = ({ user }: UserBarProps) => {
  const dispatch = useAppDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const initial = user.name?.trim().charAt(0).toUpperCase() || 'U';

  return (
    <div className={css.wrapper} ref={dropdownRef}>
      <button
        type="button"
        className={css.trigger}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <span className={css.avatar}>
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className={css.avatarImg} />
          ) : (
            <span className={css.avatarFallback}>{initial}</span>
          )}
        </span>

        <span className={css.name}>{user.name}</span>

        <Icon
          name="icon-chevron-down"
          width={18}
          height={18}
          className={clsx(css.chevron, isOpen && css.chevronRotated)}
        />
      </button>

      {isOpen && (
        <div className={css.dropdown} role="menu">
          <Link
            to={`/user/${user.id}`}
            className={css.dropdownItem}
            role="menuitem"
            onClick={() => setIsOpen(false)}
          >
            Profile
          </Link>

          <button
            type="button"
            className={css.dropdownItem}
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              dispatch(openAuthModal('logOut'));
            }}
          >
            Log out
            <Icon name="icon-arrow-up-right" width={18} height={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default UserBar;
