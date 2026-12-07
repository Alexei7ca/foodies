interface IconProps {
  name: string;
  width?: number;
  height?: number;
  className?: string;
  ariaLabel?: string;
}

export function Icon({ name, width = 18, height = 18, className, ariaLabel }: IconProps) {
  return (
    <svg
      width={width}
      height={height}
      className={className}
      aria-hidden={ariaLabel ? undefined : true}
      aria-label={ariaLabel}
      role={ariaLabel ? 'img' : undefined}
    >
      <use href={`/icons/sprite.svg#${name}`} />
    </svg>
  );
}
