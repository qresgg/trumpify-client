import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import styles from '../styles/changeUserInfo.module.scss';
import { Camera, UserRound, X, Check, LoaderCircle } from 'lucide-react';
import { useSelector, useDispatch, useStore } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

import AvatarCropper from '../../../shared/wrappers/AvatarCropper';
import { isValidUserName } from '../../../lib/regexp';
import { changeAvaUserName } from '../util/change.userProfile.util';
import { useMessage } from '../../../hooks/global/useMessage';
import { useModal } from '../../../hooks/global/useModal';
import { usePreviewImage } from '../../../hooks/global/usePreviewImage';
import { setModalView } from '../../../lib/redux/pages/viewSlice';

const avatarMode = { type: 'avatar' };

export function InfoChange() {
    const dispatch = useDispatch();
    const store = useStore();
    const user = useSelector(state => state.data.user);
    const modalStateShowCropperUserPage = useSelector(state => state.view.modal.modalStateShowCropperUserPage);
    const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, reset, watch } = useForm({
        defaultValues: { userName: user?.user_name || '', avatar: null }
    });
    const { message, setMessage } = useMessage();
    const modal = useModal();
    const { previewImage, handleSave } = usePreviewImage({ setValue });
    const reducedMotion = useReducedMotion();
    const closeRef = useRef(null);
    const dialogRef = useRef(null);
    const avatar = watch('avatar');
    const hasAvatar = avatar || (user?.user_avatar_url && user.user_avatar_url !== 'none');

    const closeEditor = useCallback(() => {
        if (isSubmitting) return;
        dispatch(setModalView({ view: 'modalStateShowCropperUserPage', value: false }));
        dispatch(setModalView({ view: 'modalStateUserPage', value: false }));
    }, [dispatch, isSubmitting]);

    useEffect(() => {
        const previousFocus = document.activeElement;
        closeRef.current?.focus();
        return () => previousFocus?.focus?.();
    }, []);

    useEffect(() => {
        const handleKey = (event) => {
            if (event.key === 'Escape') {
                if (modalStateShowCropperUserPage) {
                    dispatch(setModalView({ view: 'modalStateShowCropperUserPage', value: false }));
                } else {
                    closeEditor();
                }
            }
            if (event.key === 'Tab' && dialogRef.current) {
                const focusable = [...dialogRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]')]
                    .filter(el => el.getClientRects().length > 0);
                if (!focusable.length) return;
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [closeEditor, modalStateShowCropperUserPage, dispatch]);

    const onSubmit = async (data) => {
        const saved = await changeAvaUserName(data, () => store.getState().data, dispatch, setMessage);
        if (saved) {
            reset({ userName: store.getState().data.user?.user_name || '', avatar: null });
        }
    };

    return createPortal(
        <motion.div
            className={styles['modalOverlay']}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={closeEditor}
        >
            <motion.div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="editProfileTitle"
                className={styles['modal']}
                onClick={event => event.stopPropagation()}
                initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: reducedMotion ? 0 : 0.23, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className={styles['title']}>
                    <div>
                        <span>YOUR ACCOUNT</span>
                        <h2 id="editProfileTitle">Edit profile</h2>
                        <p>Make your profile feel like you.</p>
                    </div>
                    <button ref={closeRef} type="button" aria-label="Close edit profile" disabled={isSubmitting} onClick={closeEditor}><X size={21}/></button>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                    {modalStateShowCropperUserPage ? (
                        <motion.div key="cropper" className={styles['extraModal']} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.15 }}>
                            <h3>Choose your profile photo</h3>
                            <AvatarCropper onSave={handleSave} mod={avatarMode} type="avatar" modalWindow="showCropperUserPage"/>
                            <button type="button" onClick={() => modal.closeModal('showCropperUserPage')} className={styles['cancelButton']}>Cancel</button>
                        </motion.div>
                    ) : (
                        <motion.form key="form" onSubmit={handleSubmit(onSubmit)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.15 }}>
                            <div className={styles['container']}>
                                <div className={styles['container__change']}>
                                    <button type="button" className={styles['container__upload']} disabled={isSubmitting} onClick={() => modal.openModal('showCropperUserPage')} aria-label="Choose profile photo">
                                        {hasAvatar ? (
                                            <div className={styles['container__image']} style={{ backgroundImage: previewImage?.avatar || `url(${user?.user_avatar_url})` }}/>
                                        ) : (
                                            <UserRound size={54}/>
                                        )}
                                        <span className={styles['container__camera']}><Camera size={19}/></span>
                                    </button>
                                    <button type="button" className={styles['container__photoButton']} disabled={isSubmitting} onClick={() => modal.openModal('showCropperUserPage')}>Change photo</button>
                                </div>
                                <div className={styles['name']}>
                                    <label htmlFor="profileUsername">Username</label>
                                    <input id="profileUsername" type="text" autoComplete="nickname" disabled={isSubmitting} {...register('userName', {
                                        required: 'Username is required',
                                        validate: value => value === user?.user_name || isValidUserName(value) || 'Invalid username'
                                    })}/>
                                    <p className={styles['rules']}>3–32 characters. Letters, numbers, spaces and . _ @ - are allowed.</p>
                                    {errors.userName && <p className={styles['fieldError']}>{errors.userName.message}</p>}
                                </div>
                            </div>
                            <p className={styles['attention']}>Only upload images that you have the right to use on Trumpify.</p>
                            <div className={styles['status']} aria-live="polite">
                                {message.error && <p className={styles['fieldError']}>{message.error}</p>}
                                {message.success && <p className={styles['success']}><Check size={16}/> {message.success}</p>}
                            </div>
                            <div className={styles['button']}>
                                <button type="button" className={styles['cancelButton']} disabled={isSubmitting} onClick={closeEditor}>Cancel</button>
                                <button type="submit" disabled={isSubmitting} className={styles['saveButton']}>
                                    {isSubmitting ? <><LoaderCircle size={17} className={styles['spinner']}/> Saving...</> : 'Save changes'}
                                </button>
                            </div>
                        </motion.form>
                    )}
                </AnimatePresence>
            </motion.div>
        </motion.div>, document.body
    );
}
