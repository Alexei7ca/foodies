import { useId } from 'react';
import styles from '../auth-form/auth-form.module.css';
import { Modal } from '../modal/modal';
import { SignUpForm } from './sign-up-form';

interface SignUpModalProps {
  onClose: () => void;
  onSwitchToSignIn?: () => void;
}

export function SignUpModal({ onClose, onSwitchToSignIn }: SignUpModalProps) {
  const titleId = useId();

  return (
    <Modal onClose={onClose} titleId={titleId} closeLabel="Close sign up dialog">
      <h2 id={titleId} className={styles.title}>
        Sign up
      </h2>
      <SignUpForm onSwitchToSignIn={onSwitchToSignIn} />
    </Modal>
  );
}
