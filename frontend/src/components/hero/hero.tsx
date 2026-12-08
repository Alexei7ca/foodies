import clsx from 'clsx';
import css from './hero.module.css';
import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <section className={css.hero}>
      <div className={clsx('container', css.heroContainer)}>
        <h1 className={css.title}>IMPROVE YOUR CULINARY TALENTS</h1>

        <p className={css.subtitle}>
          Amazing recipes for beginners in the world of cooking, enveloping you in the aromas and
          tastes of various cuisines.
        </p>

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
