import { useId } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/redux-hooks';
import { selectAuthLoading } from '../../redux/auth/auth-selectors';
import { logoutUser } from '../../redux/auth/auth-operations';
import { Modal } from '../modal/modal';
import styles from './log-out-modal.module.css';
import { useNavigate } from 'react-router-dom';

interface LogOutModalProps {
  onClose: () => void;
}

export function LogOutModal({ onClose }: LogOutModalProps) {
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector(selectAuthLoading);
  const navigate = useNavigate();
  const titleId = useId();

  const handleConfirm = async () => {
    await dispatch(logoutUser());
    onClose();
    navigate('/');
  };

  return (
    <Modal onClose={onClose} titleId={titleId} closeLabel="Close log out dialog">
      <h2 id={titleId} className={styles.title}>
        Are you logging out?
      </h2>

      <p className={styles.text}>You can always log back in any time.</p>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.confirm}
          onClick={handleConfirm}
          disabled={isLoading}
        >
          Log out
        </button>
        <button type="button" className={styles.cancel} onClick={onClose}>
          Cancel
        </button>
      </div>
    </Modal>
  );
}
