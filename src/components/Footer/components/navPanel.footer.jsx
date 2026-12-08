import styles from '../footer.module.scss';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Library, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef } from 'react';
import { useMusicActions } from '../../../hooks/global/useMusicActions';
import { useDispatch, useSelector } from 'react-redux';
import { toggleLibraryState, setModalView } from '../../../lib/redux/pages/viewSlice';
import { useModal } from '../../../hooks/global/useModal';
import { SearchBar } from '../../Header/snippet/searchBar.snippet';

function MobileSearch({ onClose }) {
    const searchRef = useRef(null);
    const reduceMotion = useReducedMotion();
    useEffect(() => {
        searchRef.current?.querySelector('input')?.focus();
        const handleKey = event => { if (event.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [onClose]);
    return (
        <motion.div className={styles.navPanel__search}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
            animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduceMotion ? 0 : -6, pointerEvents: 'none' }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}>
            <div className={styles.navPanel__searchHeader}>
                <span>Search music</span>
                <button type="button" className={styles.iconButton} aria-label="Close search" onClick={onClose}><X size={20}/></button>
            </div>
            <div ref={searchRef} className={styles.navPanel__searchBox} onClick={event => {
                if (event.target.closest('a')) onClose();
            }}><SearchBar/></div>
        </motion.div>
    );
}

export function NavPanelFooter() {
    const dispatch = useDispatch();
    const musicPlayer = useMusicActions();
    const modal = useModal();
    const location = useLocation();
    const libState = useSelector(state => state.view.mobileStates.library);
    const searchState = useSelector(state => state.view.modal.modalStateSearchMenu);
    const selectedSong = useSelector(state => state.music.song.selectedSong);
    const closeSearch = useCallback(() => {
        dispatch(setModalView({ view: 'modalStateSearchMenu', value: false }));
    }, [dispatch]);
    const activeHome = location.pathname === '/' && !libState && !searchState && !selectedSong;

    const openLibrary = () => {
        modal.closeModal('searchMenu');
        modal.closeModal('dropDownMenu');
        musicPlayer.closeSelectedSong();
        dispatch(toggleLibraryState());
    };
    const closeOtherTabs = () => {
        dispatch(toggleLibraryState(false));
        modal.closeModal('searchMenu');
        modal.closeModal('dropDownMenu');
        musicPlayer.closeSelectedSong();
        musicPlayer.closeSelectedPlaylist();
    };
    const openSearch = () => {
        if (searchState) return modal.closeModal('searchMenu');
        dispatch(toggleLibraryState(false));
        musicPlayer.closeSelectedSong();
        modal.closeModal('dropDownMenu');
        modal.openModal('searchMenu');
    };
    const itemClass = active => `${styles.navPanel__item} ${active ? styles['navPanel__item--active'] : ''}`;

    return (
        <>
            <AnimatePresence>
                {searchState && <MobileSearch onClose={closeSearch}/>}
            </AnimatePresence>
            <nav className={styles.navPanel} aria-label="Main navigation">
                <Link to="/" className={`${itemClass(activeHome)} link-reset`} onClick={closeOtherTabs} aria-current={activeHome ? 'page' : undefined}>
                    <Home size={23}/><span>Home</span>
                </Link>
                <button type="button" className={itemClass(searchState)} onClick={openSearch} aria-expanded={Boolean(searchState)}>
                    <Search size={23}/><span>Search</span>
                </button>
                <button type="button" className={itemClass(libState && !searchState)} onClick={openLibrary} aria-expanded={Boolean(libState)}>
                    <Library size={23}/><span>Your Library</span>
                </button>
            </nav>
        </>
    );
}
