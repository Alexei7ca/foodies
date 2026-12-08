import css from './section-title.module.css';

interface SectionTitleProps {
  text: string;
}

const SectionTitle = ({ text = '' }: SectionTitleProps) => {
  return <h2 className={css.title}>{text}</h2>;
};

export default SectionTitle;
