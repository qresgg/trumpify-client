import styles from '../../styles/changeFragment.module.scss';
import { useState, useRef } from 'react';
import { isValidPassword } from '../../../../lib/regexp';
import { useForm } from 'react-hook-form';
import { useMessage } from '../../../../hooks/global/useMessage';
import { Eye, EyeOff } from 'lucide-react';
import { changePassword } from '../../util/accountSettings.service';

export function ChangePassword({ onCancel, onSaving }) {
    const { register, handleSubmit, reset, getValues, formState: { errors, isSubmitting } } = useForm();
    const { message, setMessage } = useMessage();
    const [visibility, setVisibility] = useState({ password: false, passwordConfirm: false });
    const inFlight = useRef(false);
    const toggleVisibility = name => setVisibility(prev => ({ ...prev, [name]: !prev[name] }));

    const change = async (data) => {
        if (inFlight.current) return;
        inFlight.current = true;
        onSaving?.(true);
        setMessage({});
        try {
            const res = await changePassword({ password: data.password, passwordConfirm: data.passwordConfirm });
            reset();
            setVisibility({ password: false, passwordConfirm: false });
            setMessage({ success: res?.message || 'Password has been successfully updated' });
        } catch (error) {
            setMessage({ error: error.message || 'Unable to change password' });
        } finally {
            inFlight.current = false;
            onSaving?.(false);
        }
    };
    const fields = [
        { name: 'password', label: 'New password', rules: { required: 'Password is required', validate: value => isValidPassword(value) || 'Use at least 8 characters, an uppercase letter, a number and a symbol' } },
        { name: 'passwordConfirm', label: 'Confirm new password', rules: { required: 'Confirm your password', validate: value => value === getValues('password') || 'Passwords do not match' } }
    ];

    return (
        <div className={styles['container']}>
            <h3>Change password</h3>
            <p>Use at least 8 characters, an uppercase letter, a number and a symbol.</p>
            <form onSubmit={handleSubmit(change)} noValidate>
                <fieldset disabled={isSubmitting} className={styles['container__fields']}>
                    {fields.map(({ name, label, rules }) => (
                        <div key={name} className={styles['container__item']}>
                            <label htmlFor={`settings-${name}`}>{label}</label>
                            <div className={styles['container__password']}>
                                <input id={`settings-${name}`} type={visibility[name] ? 'text' : 'password'} autoComplete="new-password" placeholder={label} aria-invalid={Boolean(errors[name])} {...register(name, rules)}/>
                                <button type="button" className={styles['container__showButton']} aria-label={visibility[name] ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={visibility[name]} onClick={() => toggleVisibility(name)}>{visibility[name] ? <EyeOff size={19}/> : <Eye size={19}/>}</button>
                            </div>
                            {errors[name] && <span className={styles['container__error']}>{errors[name].message}</span>}
                        </div>
                    ))}
                </fieldset>
                {message.success && <div role="status" className={styles['container__success']}>{message.success}</div>}
                {message.error && <div role="alert" className={styles['container__error']}>{message.error}</div>}
                <div className={styles['container__actions']}>
                    <button type="button" disabled={isSubmitting} onClick={onCancel}>Cancel</button>
                    <button type="submit" disabled={isSubmitting} className={styles['container__submit']}>{isSubmitting ? 'Saving...' : 'Save password'}</button>
                </div>
            </form>
        </div>
    );
}
