import styles from '../../styles/changeFragment.module.scss';
import { useSelector, useDispatch, useStore } from 'react-redux';
import { useRef } from 'react';
import { isValidEmail } from '../../../../lib/regexp';
import { useMessage } from '../../../../hooks/global/useMessage';
import { useForm } from 'react-hook-form';
import { setData } from '../../../../lib/redux/data/dataSlice';
import { changeEmail } from '../../util/accountSettings.service';

export function ChangeEmailFragment({ onCancel, onSaving }) {
    const user = useSelector(state => state.data.user);
    const dispatch = useDispatch();
    const store = useStore();
    const inFlight = useRef(false);
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: { email: user?.user_email || '', newEmail: '' } });
    const { message, setMessage } = useMessage();

    const change = async (data) => {
        if (inFlight.current) return;
        const email = data.email.trim();
        const newEmail = data.newEmail.trim();
        if (email === newEmail) {
            setMessage({ error: 'The emails are the same' });
            return;
        }
        inFlight.current = true;
        onSaving?.(true);
        setMessage({});
        try {
            const res = await changeEmail({ email, newEmail });
            const current = store.getState().data;
            if (current.user?._id === user?._id) {
                dispatch(setData({ user: { ...current.user, user_email: newEmail }, artist: current.artist, lib: current.lib }));
            }
            reset({ email: newEmail, newEmail: '' });
            setMessage({ success: res?.message || 'Email has been successfully updated' });
        } catch (error) {
            setMessage({ error: error.message || 'Unable to change email' });
        } finally {
            inFlight.current = false;
            onSaving?.(false);
        }
    };
    const emailRules = { required: 'Email is required', validate: value => isValidEmail(value.trim()) || 'Invalid email format' };

    return (
        <div className={styles['container']}>
            <h3>Change email address</h3>
            <p>Enter your current email and the address you want to use.</p>
            <form onSubmit={handleSubmit(change)} noValidate>
                <fieldset disabled={isSubmitting} className={styles['container__fields']}>
                    <div className={styles['container__item']}>
                        <label htmlFor="current-email">Current email</label>
                        <input id="current-email" type="email" autoComplete="email" placeholder="Current email address" aria-invalid={Boolean(errors.email)} {...register('email', emailRules)}/>
                        {errors.email && <span className={styles['container__error']}>{errors.email.message}</span>}
                    </div>
                    <div className={styles['container__item']}>
                        <label htmlFor="new-email">New email</label>
                        <input id="new-email" type="email" autoComplete="off" placeholder="you@example.com" aria-invalid={Boolean(errors.newEmail)} {...register('newEmail', emailRules)}/>
                        {errors.newEmail && <span className={styles['container__error']}>{errors.newEmail.message}</span>}
                    </div>
                </fieldset>
                {message.success && <div role="status" className={styles['container__success']}>{message.success}</div>}
                {message.error && <div role="alert" className={styles['container__error']}>{message.error}</div>}
                <div className={styles['container__actions']}>
                    <button type="button" disabled={isSubmitting} onClick={onCancel}>Cancel</button>
                    <button type="submit" disabled={isSubmitting} className={styles['container__submit']}>{isSubmitting ? 'Saving...' : 'Save email'}</button>
                </div>
            </form>
        </div>
    );
}
