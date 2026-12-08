import { useSelector } from 'react-redux';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Home, Music2, Disc3, ChevronDown } from 'lucide-react';
import styles from './header.module.scss';
import { DropdownMenu } from './snippet/dropdownmenu.snippet';
import { UserImage } from '../../hooks/UserImage';
import { SearchBar } from './snippet/searchBar.snippet';
import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { useModal } from '../../hooks/global/useModal';
import { useMusicActions } from '../../hooks/global/useMusicActions';

export function Header () {
    const { handleLogout } = useAuth();
    const user = useSelector((state) => state.data.user);
    const artist = useSelector((state) => state.data.artist);
    const { modalStateDropDownMenu, modalStateSearchMenu } = useSelector((state) => state.view.modal);
    const modal = useModal();
    const musicPlayer = useMusicActions();
    const reduceMotion = useReducedMotion();

    const toggleDropMenu = () => {
        if (modalStateDropDownMenu) {
            modal.closeModal('dropDownMenu');
        } else {
            modal.closeModal('searchMenu');
            modal.openModal('dropDownMenu');
        }
    };

    const closeHome = () => {
        modal.closeModal('searchMenu');
        modal.closeModal('dropDownMenu');
        musicPlayer.closeSelectedPlaylist();
    };

    return (
        <header className={styles['header']}>
            <AnimatePresence>
                {modalStateSearchMenu && (
                    <motion.div
                        className={styles['blackScreen']}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, pointerEvents: 'none' }}
                        transition={{ duration: reduceMotion ? 0 : 0.18 }}
                        onClick={() => modal.closeModal('searchMenu')}
                    />
                )}
            </AnimatePresence>
            <div className={styles['navBar']}>
                <Link to="/" className={`${styles['navBar__logo']} link-reset`} onClick={closeHome} aria-label="Trumpify home">
                    <div className={styles['navBar__logo--icon']}></div>
                </Link>
                <Link to="/" className={`${styles['navBar__home']} link-reset`} onClick={closeHome} title="Home" aria-label="Home">
                    <Home size={21}/>
                </Link>
                <SearchBar/>
                <div className={styles['navBar__actions']}>
                    <Link to="create/song" className={`${styles['navBar__action']} ${!artist?._id ? styles['navBar__action--inactive'] : ''} link-reset`} title="New Song">
                        <Music2 size={17}/><span>New Song</span>
                    </Link>
                    <Link to="create/album" className={`${styles['navBar__action']} ${!artist?._id ? styles['navBar__action--inactive'] : ''} link-reset`} title="New Album">
                        <Disc3 size={17}/><span>New Album</span>
                    </Link>
                </div>
            </div>
            <div className={styles['userBar']}>
                <div className={styles['userBar__dropMenu']}>
                    <button
                        type="button"
                        className={`${styles['userBar__profile']} ${modalStateDropDownMenu ? styles['userBar__profile--active'] : ''}`}
                        onClick={toggleDropMenu}
                        title={user?.user_name || 'Account'}
                        aria-label="Account menu"
                        aria-expanded={Boolean(modalStateDropDownMenu)}
                        aria-controls={modalStateDropDownMenu ? 'header-account-menu' : undefined}
                    >
                        <div className={styles['userBar__avatar']}>
                            {user?.user_avatar_url && user.user_avatar_url !== 'none' ? (
                                <UserImage width={'34px'} height={'34px'}/>
                            ) : (
                                <span>{user?.user_name?.charAt(0)?.toUpperCase() || '?'}</span>
                            )}
                        </div>
                        <span className={styles['userBar__name']}>{user?.user_name || 'Account'}</span>
                        <ChevronDown size={16} className={styles['userBar__chevron']}/>
                    </button>
                    <DropdownMenu isOpen={modalStateDropDownMenu} onLogout={handleLogout}/>
                </div>
            </div>
        </header>
    )
}
