import type { ReactNode } from 'react';
import clsx from 'clsx';
import css from './sub-title.module.css';

export type SubtitleVariant = 'section' | 'hero';

interface SubtitleProps {
  children: ReactNode;
  variant?: SubtitleVariant;
  className?: string;
}

export function SubTitle({ children, variant = 'section', className }: SubtitleProps) {
  return <p className={clsx(css.subtitle, css[variant], className)}>{children}</p>;
}
