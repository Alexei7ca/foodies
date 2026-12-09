import { useAppDispatch, useAppSelector } from '../../hooks/redux-hooks';
import { selectActiveAuthModal } from '../../redux/ui/ui-selectors';
import { closeAuthModal, openAuthModal } from '../../redux/ui/ui-slice';
import { LogOutModal } from '../log-out-modal/log-out-modal';
import { SignInModal } from '../sign-in-modal/sign-in-modal';
import { SignUpModal } from '../sign-up-modal/sign-up-modal';

export function AuthModals() {
  const dispatch = useAppDispatch();
  const active = useAppSelector(selectActiveAuthModal);

  if (!active) return null;

  const close = () => dispatch(closeAuthModal());
  const open = (kind: 'signIn' | 'signUp') => () => dispatch(openAuthModal(kind));

  switch (active) {
    case 'signIn':
      return <SignInModal onClose={close} onSwitchToSignUp={open('signUp')} />;
    case 'signUp':
      return <SignUpModal onClose={close} onSwitchToSignIn={open('signIn')} />;
    case 'logOut':
      return <LogOutModal onClose={close} />;
  }
}
