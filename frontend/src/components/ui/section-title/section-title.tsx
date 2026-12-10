import clsx from 'clsx';
import css from './section-title.module.css';
import { ReactNode } from 'react';

interface SectionTitleProps {
  children: ReactNode;
  className?: string;
}

export function SectionTitle({ children, className }: SectionTitleProps) {
  return <h2 className={clsx(css.title, className)}>{children}</h2>;
}

export default SectionTitle;
