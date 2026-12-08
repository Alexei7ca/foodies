import clsx from 'clsx';
import { Link } from 'react-router-dom';

import Logo from '../../logo';
import css from './footer.module.css';
import { Icon } from '../../icon/icon.tsx';

const Footer = () => {
  return (
    <footer className={css.footer}>
      <div className={clsx('container', css.topRow)}>
        <Logo variant="dark" />
        <ul className={css.networkList}>
          <li>
            <Link
              className={css.networkLink}
              to="https://www.facebook.com/goITclub/"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Icon name="icon-facebook" />
            </Link>
          </li>

          <li>
            <Link
              className={css.networkLink}
              to="https://www.instagram.com/goitclub/"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Icon name="icon-instagram" />
            </Link>
          </li>

          <li>
            <Link
              className={css.networkLink}
              to="https://www.youtube.com/c/GoIT"
              rel="noopener noreferrer"
              target="_blank"
            >
              <Icon name="icon-youtube" />
            </Link>
          </li>
        </ul>
      </div>

      <div className={css.divider} />

      <div className="container">
        <p className={css.copyright}>@2024, Foodies. All rights reserved</p>
      </div>
    </footer>
  );
};
export default Footer;
