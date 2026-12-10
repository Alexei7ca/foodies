import type { ReactNode } from 'react';
import clsx from 'clsx';
import css from './main-title.module.css';

export type MainTitleVariant = 'hero' | 'page';

interface MainTitleProps {
  children: ReactNode;
  variant?: MainTitleVariant;
  className?: string;
}

export function MainTitle({ children, variant = 'page', className }: MainTitleProps) {
  return <h1 className={clsx(css.title, css[variant], className)}>{children}</h1>;
}
