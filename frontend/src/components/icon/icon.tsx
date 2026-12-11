import styles from './icon.module.css';

interface IconProps {
  name: string;
  width?: number;
  height?: number;
  className?: string;
  ariaLabel?: string;
}

export function Icon({ name, width = 18, height = 18, className, ariaLabel }: IconProps) {
  const iconClassName = className ? `${styles.icon} ${className}` : styles.icon;

  return (
    <svg
      width={width}
      height={height}
      className={iconClassName}
      aria-hidden={ariaLabel ? undefined : true}
      aria-label={ariaLabel}
      role={ariaLabel ? 'img' : undefined}
      focusable="false"
    >
      <use href={`${import.meta.env.BASE_URL}icons/sprite.svg#${name}`} />
    </svg>
  );
}
