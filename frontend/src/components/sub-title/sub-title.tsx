import css from './sub-title.module.css';

interface SubTitleProps {
  text: string;
}

const SubTitle = ({ text }: SubTitleProps) => {
  return <p className={css.subtitle}>{text}</p>;
};

export default SubTitle;
