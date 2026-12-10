import clsx from 'clsx';
import css from './hero.module.css';
import { Link } from 'react-router-dom';
import { MainTitle, SubTitle } from '../ui';

const Hero = () => {
  return (
    <section className={css.hero}>
      <div className={clsx('container', css.heroContainer)}>
        <MainTitle variant={"hero"}>IMPROVE YOUR CULINARY TALENTS</MainTitle>

        <SubTitle variant={"hero"}>
          Amazing recipes for beginners in the world of cooking, enveloping you in the aromas and
          tastes of various cuisines.
        </SubTitle>

        <Link to="/recipe/add" className={css.ctaButton}>
          ADD RECIPE
        </Link>
      </div>

      <div className={css.imagesWrapper}>
        <img src="/images/dish-dessert.png" alt="Chocolate dessert" className={css.imageSm} />
        <img src="/images/beef-wellington.png" alt="Beef Wellington" className={css.imageLg} />
      </div>
    </section>
  );
};

export default Hero;
