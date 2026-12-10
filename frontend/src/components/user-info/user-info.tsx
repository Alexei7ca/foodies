import { useRef, type ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import type { UserProfile } from '../../types/user.types';
import { DEFAULT_AVATAR } from '../../utils/default-avatar';
import css from './user-info.module.css';

const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

interface UserInfoProps {
  profile: UserProfile;
  isOwn: boolean;
  onAvatarSelect?: (file: File) => void;
  isAvatarUploading?: boolean;
}

export function UserInfo({ profile, isOwn, onAvatarSelect, isAvatarUploading }: UserInfoProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { counts } = profile;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !onAvatarSelect) return;
    if (!AVATAR_TYPES.includes(file.type)) {
      toast.error('Please choose a JPEG, PNG or WebP image.');
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error('The image must be 5 MB or smaller.');
      return;
    }
    onAvatarSelect(file);
  };

  const stats: { label: string; value: string | number }[] = [
    { label: 'Email', value: profile.email },
    { label: 'Added recipes', value: counts.recipes },
    ...(isOwn ? [{ label: 'Favorites', value: counts.favorites ?? 0 }] : []),
    { label: 'Followers', value: counts.followers },
    ...(isOwn ? [{ label: 'Following', value: counts.following ?? 0 }] : []),
  ];

  return (
    <div className={css.card}>
      <div className={css.avatarWrap}>
        <img className={css.avatar} src={profile.avatar ?? DEFAULT_AVATAR} alt={profile.name} />
        {isOwn && (
          <>
            <button
              type="button"
              className={css.upload}
              onClick={() => inputRef.current?.click()}
              disabled={isAvatarUploading}
              aria-label="Upload avatar"
            >
              <svg className={css.uploadIcon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 2v12M2 8h12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <input
              ref={inputRef}
              className={css.fileInput}
              type="file"
              accept={AVATAR_TYPES.join(',')}
              onChange={handleFileChange}
              tabIndex={-1}
            />
          </>
        )}
      </div>
      <h2 className={css.name}>{profile.name}</h2>
      <ul className={css.stats}>
        {stats.map((stat) => (
          <li key={stat.label} className={css.stat}>
            <span className={css.label}>{stat.label}:</span>
            <span className={css.value}>{stat.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
