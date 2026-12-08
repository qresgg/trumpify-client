import styles from '../auth.module.scss';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Loader2, Mail, LockKeyhole, UserRound, AlertCircle, CheckCircle2, Circle, Check } from 'lucide-react';
import { isValidEmail, isValidPassword, isValidUserName } from '../../../lib/regexp';

export default function Registration() {
    const { register, handleSubmit, watch, getValues, formState: { errors, isSubmitting } } = useForm({ mode: 'onTouched', defaultValues: { email: '', userName: '', password: '', passwordConfirm: '' } });
    const { message, handleRegistration } = useAuth();
    const [visible, setVisible] = useState({ password: false, passwordConfirm: false });
    const password = watch('password');
    const checks = [
        { label: '8 or more characters', valid: password.length >= 8 },
        { label: 'Uppercase letter', valid: /[A-Z]/.test(password) },
        { label: 'One number', valid: /[0-9]/.test(password) },
        { label: 'Special character', valid: /[^A-Za-z0-9]/.test(password) }
    ];
    const strength = checks.filter(check => check.valid).length;
    const toggleVisibility = name => setVisible(prev => ({ ...prev, [name]: !prev[name] }));

    return (
        <div className={styles['auth__content']}>
            <header className={styles['auth__heading']}>
                <span>JOIN THE COMMUNITY</span>
                <h1>Create your account.</h1>
                <p>A world of music starts with you.</p>
            </header>
            {message?.error && <div className={styles['auth__error']} role="alert"><AlertCircle size={18} />{message.error}</div>}
            {message?.success && <div className={styles['auth__success']} role="status"><CheckCircle2 size={18} />{message.success}</div>}
            <form className={styles['auth__form']} onSubmit={handleSubmit(handleRegistration)} noValidate>
                <div className={styles['auth__field']}>
                    <label htmlFor="register-email">Email address</label>
                    <div className={styles['auth__input']}>
                        <Mail size={18} aria-hidden="true" />
                        <input id="register-email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'register-email-error' : undefined} {...register('email', { required: 'Enter your email address.', setValueAs: value => value.trim(), validate: value => isValidEmail(value) || 'Enter a valid email address.' })} />
                    </div>
                    {errors.email && <p id="register-email-error" className={styles['auth__field-error']}>{errors.email.message}</p>}
                </div>
                <div className={styles['auth__field']}>
                    <label htmlFor="register-username">Username</label>
                    <div className={styles['auth__input']}>
                        <UserRound size={18} aria-hidden="true" />
                        <input id="register-username" autoComplete="username" maxLength={32} placeholder="Choose a username" aria-invalid={Boolean(errors.userName)} aria-describedby={errors.userName ? 'register-username-error' : undefined} {...register('userName', { required: 'Enter a username.', setValueAs: value => value.trim(), validate: value => isValidUserName(value) || 'Use 3–32 letters, numbers or allowed symbols.' })} />
                    </div>
                    {errors.userName && <p id="register-username-error" className={styles['auth__field-error']}>{errors.userName.message}</p>}
                </div>
                <div className={styles['auth__field']}>
                    <label htmlFor="register-password">Password</label>
                    <div className={styles['auth__input']}>
                        <LockKeyhole size={18} aria-hidden="true" />
                        <input id="register-password" type={visible.password ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-rules register-password-error' : 'password-rules'} {...register('password', { required: 'Enter a password.', validate: value => isValidPassword(value) || 'Complete all password requirements.' })} />
                        <button type="button" className={styles['auth__visibility']} aria-label={visible.password ? 'Hide password' : 'Show password'} aria-pressed={visible.password} onClick={() => toggleVisibility('password')}>{visible.password ? <EyeOff size={19} /> : <Eye size={19} />}</button>
                    </div>
                    <div id="password-rules" className={styles['auth__requirements']}>
                        <div className={styles['auth__strength']} aria-hidden="true">{checks.map((check, index) => <span key={check.label} data-filled={index < strength} />)}</div>
                        <div className={styles['auth__checks']}>
                            {checks.map(check => <span key={check.label} data-valid={check.valid}>{check.valid ? <Check size={14} aria-hidden="true" /> : <Circle size={12} aria-hidden="true" />}<span className={styles['auth__sr-only']}>{check.valid ? 'Met: ' : 'Required: '}</span>{check.label}</span>)}
                        </div>
                    </div>
                    {errors.password && <p id="register-password-error" className={styles['auth__field-error']}>{errors.password.message}</p>}
                </div>
                <div className={styles['auth__field']}>
                    <label htmlFor="register-confirm">Confirm password</label>
                    <div className={styles['auth__input']}>
                        <LockKeyhole size={18} aria-hidden="true" />
                        <input id="register-confirm" type={visible.passwordConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Repeat your password" aria-invalid={Boolean(errors.passwordConfirm)} aria-describedby={errors.passwordConfirm ? 'register-confirm-error' : undefined} {...register('passwordConfirm', { required: 'Confirm your password.', validate: value => value === getValues('password') || 'Passwords do not match.' })} />
                        <button type="button" className={styles['auth__visibility']} aria-label={visible.passwordConfirm ? 'Hide confirmation' : 'Show confirmation'} aria-pressed={visible.passwordConfirm} onClick={() => toggleVisibility('passwordConfirm')}>{visible.passwordConfirm ? <EyeOff size={19} /> : <Eye size={19} />}</button>
                    </div>
                    {errors.passwordConfirm && <p id="register-confirm-error" className={styles['auth__field-error']}>{errors.passwordConfirm.message}</p>}
                </div>
                <button type="submit" className={styles['auth__submit']} disabled={isSubmitting}>{isSubmitting ? <>Creating account… <Loader2 className={styles['auth__spinner']} size={19} /></> : <>Create account <ArrowRight size={19} /></>}</button>
            </form>
            <p className={styles['auth__switch']}>Already have an account? <Link to="/login">Log in</Link></p>
        </div>
    );
}
