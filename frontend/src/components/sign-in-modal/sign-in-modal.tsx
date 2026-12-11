import { useId } from 'react';
import styles from '../auth-form/auth-form.module.css';
import { Modal } from '../modal/modal';
import { SignInForm } from './sign-in-form';

interface SignInModalProps {
  onClose: () => void;
  onSwitchToSignUp?: () => void;
}

export function SignInModal({ onClose, onSwitchToSignUp }: SignInModalProps) {
  const titleId = useId();

  return (
    <Modal onClose={onClose} titleId={titleId} closeLabel="Close sign in dialog">
      <h2 id={titleId} className={styles.title}>
        Sign in
      </h2>
      <SignInForm onSwitchToSignUp={onSwitchToSignUp} />
    </Modal>
  );
}
