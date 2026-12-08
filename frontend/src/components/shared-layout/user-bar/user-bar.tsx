import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import css from './user-bar.module.css';

interface UserBarProps {
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
  onOpenLogout: () => void;
}

const UserBar = ({ user, onOpenLogout }: UserBarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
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
  }, []);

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

        <svg
          className={clsx(css.chevron, isOpen && css.chevronRotated)}
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
        >
          <path
            d="M4.5 6.75L9 11.25L13.5 6.75"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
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
              onOpenLogout();
            }}
          >
            Log out
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path
                d="M5.25 12.75L12.75 5.25M12.75 5.25H6M12.75 5.25V12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default UserBar;
