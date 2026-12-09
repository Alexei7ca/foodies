import css from './sub-title.module.css';
import clsx from 'clsx';

interface SubTitleProps {
  text: string;
  className?: string;
}

const SubTitle = ({ text, className }: SubTitleProps) => {
  return <p className={clsx(css.subtitle, className)}>{text}</p>;
};

export default SubTitle;
