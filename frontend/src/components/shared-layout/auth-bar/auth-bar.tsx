import css from './auth-bar.module.css';
import { useState } from 'react';
import clsx from 'clsx';

interface AuthBarProps {
  onOpenSignIn: () => void;
  onOpenSignUp: () => void;
}

const AuthBar = ({ onOpenSignIn, onOpenSignUp }: AuthBarProps) => {
  const [activeBtn, setActiveBtn] = useState<'signin' | 'signup'>('signup');

  const handleSignInClick = () => {
    setActiveBtn('signin');
    onOpenSignIn();
  };

  const handleSignUpClick = () => {
    setActiveBtn('signup');
    onOpenSignUp();
  };

  return (
    <div className={css.authBar}>
      <button
        type="button"
        className={clsx(css.signInBtn, activeBtn === 'signin' && css.active)}
        onClick={handleSignInClick}
      >
        Sign in
      </button>

      <button
        type="button"
        className={clsx(css.signUpBtn, activeBtn === 'signup' && css.active)}
        onClick={handleSignUpClick}
      >
        Sign up
      </button>
    </div>
  );
};

export default AuthBar;
