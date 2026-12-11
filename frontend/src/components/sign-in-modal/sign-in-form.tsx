import { useFormik } from 'formik';
import { useId, useState } from 'react';
import toast from 'react-hot-toast';
import * as yup from 'yup';
import { useAppDispatch } from '../../hooks/redux-hooks';
import { loginUser } from '../../redux/auth/auth-operations';
import styles from '../auth-form/auth-form.module.css';
import { Icon } from '../icon/icon';

const signInSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required('Email is required')
    .email('Please provide a valid email address'),
  password: yup.string().required('Password is required'),
});

type SignInValues = yup.InferType<typeof signInSchema>;

interface SignInFormProps {
  onSwitchToSignUp?: () => void;
}

export function SignInForm({ onSwitchToSignUp }: SignInFormProps) {
  const dispatch = useAppDispatch();
  const emailId = useId();
  const passwordId = useId();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const formik = useFormik<SignInValues>({
    initialValues: { email: '', password: '' },
    validationSchema: signInSchema,
    onSubmit: async (values) => {
      try {
        await dispatch(loginUser(values)).unwrap();
      } catch (error) {
        toast.error(typeof error === 'string' ? error : 'Sign in failed');
      }
    },
  });

  const isSubmitDisabled =
    formik.isSubmitting ||
    !formik.values.email.trim() ||
    !formik.values.password ||
    !formik.isValid;

  const emailError = formik.touched.email ? formik.errors.email : undefined;
  const passwordError = formik.touched.password ? formik.errors.password : undefined;

  return (
    <form className={styles.form} onSubmit={formik.handleSubmit} noValidate>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label className="visually-hidden" htmlFor={emailId}>
            Email
          </label>
          <input
            id={emailId}
            className={styles.input}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Email*"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? `${emailId}-error` : undefined}
          />
          {emailError ? (
            <p className={styles.error} id={`${emailId}-error`}>
              {emailError}
            </p>
          ) : null}
        </div>

        <div className={styles.field}>
          <label className="visually-hidden" htmlFor={passwordId}>
            Password
          </label>
          <div className={styles.passwordControl}>
            <input
              id={passwordId}
              className={`${styles.input} ${styles.passwordInput}`}
              type={isPasswordVisible ? 'text' : 'password'}
              name="password"
              autoComplete="current-password"
              placeholder="Password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? `${passwordId}-error` : undefined}
            />
            <button
              type="button"
              className={styles.toggle}
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
              aria-pressed={isPasswordVisible}
            >
              <Icon name={isPasswordVisible ? 'icon-eye' : 'icon-eye-off'} width={18} height={18} />
            </button>
          </div>
          {passwordError ? (
            <p className={styles.error} id={`${passwordId}-error`}>
              {passwordError}
            </p>
          ) : null}
        </div>
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.submit} disabled={isSubmitDisabled}>
          Sign in
        </button>
        <p className={styles.switch}>
          Don&apos;t have an account?{' '}
          <button type="button" className={styles.switchLink} onClick={onSwitchToSignUp}>
            Create an account
          </button>
        </p>
      </div>
    </form>
  );
}
