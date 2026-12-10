import styles from '../auth.module.scss';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Loader2, Mail, LockKeyhole, AlertCircle, CheckCircle2 } from 'lucide-react';
import { isValidEmail } from '../../../lib/regexp';

export default function Login() {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { email: '', password: '' } });
    const { handleLogin, message } = useAuth();
    const { state } = useLocation();
    const [visible, setVisible] = useState(false);
    const success = message?.success || (!message?.error && state?.registrationSuccess);

    return (
        <div className={styles['auth__content']}>
            <header className={styles['auth__heading']}>
                <span>WELCOME BACK</span>
                <h1>Log in to soundwave.</h1>
                <p>Your favorite music is waiting for you.</p>
            </header>
            {message?.error && <div className={styles['auth__error']} role="alert"><AlertCircle size={18} />{message.error}</div>}
            {success && <div className={styles['auth__success']} role="status"><CheckCircle2 size={18} />{success}</div>}
            <form className={styles['auth__form']} onSubmit={handleSubmit(handleLogin)} noValidate>
                <div className={styles['auth__field']}>
                    <label htmlFor="login-email">Email address</label>
                    <div className={styles['auth__input']}>
                        <Mail size={19} aria-hidden="true" />
                        <input id="login-email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'login-email-error' : undefined} {...register('email', { required: 'Enter your email address.', setValueAs: value => value.trim(), validate: value => isValidEmail(value) || 'Enter a valid email address.' })} />
                    </div>
                    {errors.email && <p id="login-email-error" className={styles['auth__field-error']}>{errors.email.message}</p>}
                </div>
                <div className={styles['auth__field']}>
                    <label htmlFor="login-password">Password</label>
                    <div className={styles['auth__input']}>
                        <LockKeyhole size={19} aria-hidden="true" />
                        <input id="login-password" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'login-password-error' : undefined} {...register('password', { required: 'Enter your password.' })} />
                        <button type="button" className={styles['auth__visibility']} aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={19} /> : <Eye size={19} />}</button>
                    </div>
                    {errors.password && <p id="login-password-error" className={styles['auth__field-error']}>{errors.password.message}</p>}
                </div>
                <button className={styles['auth__submit']} type="submit" disabled={isSubmitting}>{isSubmitting ? <>Logging in… <Loader2 className={styles['auth__spinner']} size={19} /></> : <>Log in <ArrowRight size={19} /></>}</button>
            </form>
            <p className={styles['auth__switch']}>New to soundwave? <Link to="/register">Create an account</Link></p>
        </div>
    );
}
