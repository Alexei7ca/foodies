import clsx from 'clsx';
import { useAppDispatch, useAppSelector } from '../../../hooks/redux-hooks';
import { selectActiveAuthModal } from '../../../redux/ui/ui-selectors';
import { openAuthModal } from '../../../redux/ui/ui-slice';
import css from './auth-bar.module.css';

const AuthBar = () => {
  const dispatch = useAppDispatch();
  const active = useAppSelector(selectActiveAuthModal);

  return (
    <div className={css.authBar}>
      <button
        type="button"
        className={clsx(css.signInBtn, active === 'signIn' && css.active)}
        onClick={() => dispatch(openAuthModal('signIn'))}
      >
        Sign in
      </button>

      <button
        type="button"
        className={clsx(css.signUpBtn, active === 'signUp' && css.active)}
        onClick={() => dispatch(openAuthModal('signUp'))}
      >
        Sign up
      </button>
    </div>
  );
};

export default AuthBar;
