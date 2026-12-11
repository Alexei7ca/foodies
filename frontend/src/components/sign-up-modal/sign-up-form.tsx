import { useFormik } from 'formik';
import { useId, useState } from 'react';
import toast from 'react-hot-toast';
import * as yup from 'yup';
import { useAppDispatch } from '../../hooks/redux-hooks';
import { registerUser } from '../../redux/auth/auth-operations';
import styles from '../auth-form/auth-form.module.css';
import { Icon } from '../icon/icon';

const signUpSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  email: yup
    .string()
    .trim()
    .required('Email is required')
    .email('Please provide a valid email address'),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password must be at most 128 characters'),
});

type SignUpValues = yup.InferType<typeof signUpSchema>;

interface SignUpFormProps {
  onSwitchToSignIn?: () => void;
}

export function SignUpForm({ onSwitchToSignIn }: SignUpFormProps) {
  const dispatch = useAppDispatch();
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const formik = useFormik<SignUpValues>({
    initialValues: { name: '', email: '', password: '' },
    validationSchema: signUpSchema,
    onSubmit: async (values) => {
      try {
        await dispatch(registerUser(values)).unwrap();
      } catch (error) {
        toast.error(typeof error === 'string' ? error : 'Registration failed');
      }
    },
  });

  const isSubmitDisabled =
    formik.isSubmitting ||
    !formik.values.name.trim() ||
    !formik.values.email.trim() ||
    !formik.values.password ||
    !formik.isValid;

  const nameError = formik.touched.name ? formik.errors.name : undefined;
  const emailError = formik.touched.email ? formik.errors.email : undefined;
  const passwordError = formik.touched.password ? formik.errors.password : undefined;

  return (
    <form className={styles.form} onSubmit={formik.handleSubmit} noValidate>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label className="visually-hidden" htmlFor={nameId}>
            Name
          </label>
          <input
            id={nameId}
            className={styles.input}
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Name*"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? `${nameId}-error` : undefined}
          />
          {nameError ? (
            <p className={styles.error} id={`${nameId}-error`}>
              {nameError}
            </p>
          ) : null}
        </div>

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
              autoComplete="new-password"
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
          Sign up
        </button>
        <p className={styles.switch}>
          I already have an account?{' '}
          <button type="button" className={styles.switchLink} onClick={onSwitchToSignIn}>
            Sign in
          </button>
        </p>
      </div>
    </form>
  );
}
