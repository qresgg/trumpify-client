import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { UserRound, Mic2, Settings, LogOut, ChevronRight } from 'lucide-react';
import { useModal } from '../../../hooks/global/useModal';
import styles from './dropdownmenu-snippet.module.scss';

export function DropdownMenu({ isOpen, onLogout }) {
    const { user, artist } = useSelector((state) => state.data);
    const modal = useModal();
    const reduceMotion = useReducedMotion();
    const closeMenu = () => modal.closeModal('dropDownMenu');

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') modal.closeModal('dropDownMenu');
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, modal]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="overlay"
                    className={styles['dropdownOverlay']}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, pointerEvents: 'none' }}
                    transition={{ duration: reduceMotion ? 0 : 0.18 }}
                    onClick={closeMenu}
                />
            )}
            {isOpen && (
                <motion.nav
                    key="menu"
                    id="header-account-menu"
                    aria-label="Account navigation"
                    className={styles['dropdownMenu']}
                    initial={{ opacity: 0, y: reduceMotion ? 0 : -12, scale: reduceMotion ? 1 : 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -8, scale: reduceMotion ? 1 : 0.98, pointerEvents: 'none' }}
                    transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className={styles['dropdownMenu__header']}>
                        <div className={styles['dropdownMenu__avatar']}>
                            {user?.user_avatar_url && user.user_avatar_url !== 'none' ? (
                                <img src={user.user_avatar_url} alt=""/>
                            ) : (
                                <span>{user?.user_name?.charAt(0)?.toUpperCase() || '?'}</span>
                            )}
                        </div>
                        <div className={styles['dropdownMenu__account']}>
                            <strong>{user?.user_name || 'Account'}</strong>
                            <span>{artist?._id ? 'Artist account' : 'Listener account'}</span>
                        </div>
                    </div>
                    <div className={styles['dropdownMenu__list']}>
                        {/^[a-f0-9]{24}$/i.test(String(user?._id ?? '')) && (
                            <Link to={`/page/user/${user._id}`} className={`${styles['dropdownMenu__Item']} link-reset`} onClick={closeMenu}>
                                <UserRound size={18}/><span>Profile</span><ChevronRight size={15}/>
                            </Link>
                        )}
                        {artist?._id && (
                            <Link to={`/page/artist/${artist._id}`} className={`${styles['dropdownMenu__Item']} link-reset`} onClick={closeMenu}>
                                <Mic2 size={18}/><span>Artist Page</span><ChevronRight size={15}/>
                            </Link>
                        )}
                        <Link to="/settings/general" className={`${styles['dropdownMenu__Item']} link-reset`} onClick={closeMenu}>
                            <Settings size={18}/><span>Settings</span><ChevronRight size={15}/>
                        </Link>
                    </div>
                    <div className={styles['dropdownMenu__footer']}>
                        <button type="button" className={`${styles['dropdownMenu__Item']} ${styles['dropdownMenu__Item--logout']}`} onClick={() => { closeMenu(); onLogout(); }}>
                            <LogOut size={18}/><span>Log out</span>
                        </button>
                    </div>
                </motion.nav>
            )}
        </AnimatePresence>
    );
}
