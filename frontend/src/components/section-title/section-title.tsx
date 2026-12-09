import css from './section-title.module.css';
import clsx from 'clsx';

interface SectionTitleProps {
  text: string;
  className?: string;
}

const SectionTitle = ({ text = '', className }: SectionTitleProps) => {
  return <h2 className={clsx(css.title, className)}>{text}</h2>;
};

export default SectionTitle;
