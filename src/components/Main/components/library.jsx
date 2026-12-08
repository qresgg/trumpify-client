import styles from './styles/library.module.scss';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { Library as LibraryIcon, Heart, Disc3, Search, X, Play, Pause, LoaderCircle, ChevronRight } from 'lucide-react';
import { toggleLibraryState } from '../../../lib/redux/pages/viewSlice';
import { useMusicActions } from '../../../hooks/global/useMusicActions';
import { fetchAlbumById, fetchLikedCollectionById } from '../../../services/api.service';

const isMobile = () => window.matchMedia('(max-width: 480px)').matches;
const getSongs = (playlist) => Array.isArray(playlist?.songs)
    ? playlist.songs.filter(song => song?._id && typeof song.song_file === 'string' && song.song_file.trim() && song.song_file !== 'none')
    : [];

function LibraryCover({ cover, liked }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [cover]);
    return (
        <div className={`${styles['library__cover']} ${liked ? styles['library__cover--liked'] : ''}`}>
            {liked ? <Heart size={23} fill="currentColor"/> : cover && cover !== 'none' && !failed
                ? <img src={cover} alt="" loading="lazy" onError={() => setFailed(true)}/>
                : <Disc3 size={23}/>}
        </div>
    );
}

function LibraryItem({ item, to, liked, selected, playing, loading, disabled, onOpen, onPlay }) {
    return (
        <div className={`${styles['library__item']} ${selected ? styles['library__item--selected'] : ''}`}>
            <Link to={to} className={styles['library__link']} onClick={onOpen}>
                <LibraryCover cover={item.cover} liked={liked}/>
                <div className={styles['library__itemInfo']}>
                    <span className={`${styles['library__itemTitle']} ${playing ? styles['library__itemTitle--playing'] : ''}`} title={item.title}>{item.title}</span>
                    <span className={styles['library__itemMeta']}>{item.subtitle}</span>
                </div>
            </Link>
            <button type="button" className={`${styles['library__play']} ${playing ? styles['library__play--active'] : ''}`}
                disabled={disabled} onClick={onPlay} aria-label={`${playing ? 'Pause' : 'Play'} ${item.title}`}>
                {loading ? <LoaderCircle size={17} className={styles['library__spinner']}/> : playing ? <Pause size={17} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}
            </button>
        </div>
    );
}

export default function Library() {
    const dispatch = useDispatch();
    const location = useLocation();
    const musicPlayer = useMusicActions();
    const { user, lib } = useSelector(state => state.data);
    const libraryState = useSelector(state => state.view.mobileStates.library);
    const searchState = useSelector(state => state.view.modal.modalStateSearchMenu);
    const { activeSong, selectedSong } = useSelector(state => state.music.song);
    const activePlaylist = useSelector(state => state.music.playlist.activePlaylist);
    const isMusicPlaying = useSelector(state => state.music.isMusicPlaying);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [loadingId, setLoadingId] = useState(null);
    const [error, setError] = useState('');
    const requestRef = useRef(false);
    const lastRouteRef = useRef(location.key);
    const previousSongRef = useRef(selectedSong?._id);
    const wasOpenRef = useRef(false);

    const closeLibrary = () => dispatch(toggleLibraryState(false));

    // Library is always visible on desktop. The Redux flag controls mobile only.
    useEffect(() => {
        const media = window.matchMedia('(max-width: 480px)');
        const onResize = event => { if (!event.matches) dispatch(toggleLibraryState(false)); };
        media.addEventListener('change', onResize);
        return () => media.removeEventListener('change', onResize);
    }, [dispatch]);

    // Close on navigation, including browser Back/Forward and header links.
    useEffect(() => {
        if (lastRouteRef.current !== location.key && isMobile()) dispatch(toggleLibraryState(false));
        lastRouteRef.current = location.key;
    }, [location.key, dispatch]);

    // Don't leave Library open behind the Info panel or the search overlay.
    useEffect(() => {
        const newlyOpened = libraryState && !wasOpenRef.current;
        const songChanged = selectedSong?._id !== previousSongRef.current;
        wasOpenRef.current = libraryState;
        previousSongRef.current = selectedSong?._id;
        if (!isMobile() || !libraryState) return;
        if (searchState || (!newlyOpened && songChanged && selectedSong)) {
            dispatch(toggleLibraryState(false));
        } else if (newlyOpened && selectedSong) {
            musicPlayer.closeSelectedSong();
        }
    }, [libraryState, selectedSong?._id, searchState, dispatch, musicPlayer, selectedSong]);

    useEffect(() => {
        if (!libraryState) return;
        const onKey = event => {
            if (event.key === 'Escape' && isMobile()) dispatch(toggleLibraryState(false));
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [libraryState, dispatch]);

    const libraryId = user?.user_library;
    const count = user?.user_likedSongsCount;
    const items = Array.isArray(lib) ? lib.filter(item => item?._id) : [];
    const query = search.trim().toLowerCase();
    const visibleItems = filter === 'liked' ? [] : items.filter(item =>
        `${item.title || ''} ${item.artist_name || ''}`.toLowerCase().includes(query));
    const showLiked = Boolean(libraryId && filter !== 'albums' && (!query || 'liked songs collection'.includes(query)));

    const playPlaylist = async (item, liked = false) => {
        if (requestRef.current || !item?._id) return;
        setError('');
        if (activePlaylist?._id === item._id && activeSong) {
            if (selectedSong && selectedSong !== activeSong) musicPlayer.selectSong(activeSong);
            musicPlayer.togglePlayback();
            return;
        }
        requestRef.current = true;
        setLoadingId(item._id);
        try {
            // Library contains album metadata only, so get the complete playlist before playback.
            const playlist = liked ? await fetchLikedCollectionById(item._id) : await fetchAlbumById(item._id);
            const songs = getSongs(playlist);
            if (!songs.length) {
                setError('There are no playable songs in this collection.');
                return;
            }
            const nextPlaylist = { ...playlist, songs };
            // Keep the currently selected page intact; only update the active player.
            musicPlayer.closeSelectedSong();
            musicPlayer.setActiveSong({ song: songs[0], index: 0 });
            musicPlayer.setActivePlaylist(nextPlaylist);
        } catch (err) {
            console.error('Library playback error:', err);
            setError('Could not start playback. Please try again.');
        } finally {
            requestRef.current = false;
            setLoadingId(null);
        }
    };

    const likedItem = { _id: libraryId, title: 'Liked songs', subtitle: Number.isFinite(count) ? `Collection · ${count} songs` : 'Your favorite tracks' };
    const renderItem = (item, liked = false) => {
        const to = liked ? `/page/collection/liked/${item._id}` : `/page/album/${item._id}`;
        return <LibraryItem key={`${liked ? 'liked' : 'album'}-${item._id}`} item={item} to={to} liked={liked}
            selected={location.pathname === to} playing={Boolean(isMusicPlaying && activeSong && activePlaylist?._id === item._id)}
            loading={loadingId === item._id} disabled={loadingId !== null}
            onOpen={closeLibrary} onPlay={() => playPlaylist(item, liked)}/>;
    };

    return (
        <aside className={`${styles['library']} ${libraryState ? styles['library--open'] : ''} ${activeSong ? styles['library--withPlayer'] : ''}`} aria-label="Your library">
            <div className={styles['library__header']}>
                <div className={styles['library__heading']}>
                    <div className={styles['library__media']}><LibraryIcon size={22}/><h2>Your Library</h2></div>
                    <button type="button" className={styles['library__close']} onClick={closeLibrary} aria-label="Close library"><X size={21}/></button>
                </div>
                <p className={styles['library__description']}>Your music, all in one place.</p>
                <div className={styles['library__filters']}>
                    {[['all', 'All'], ['albums', 'Albums'], ['liked', 'Liked songs']].map(([value, label]) => (
                        <button type="button" key={value} aria-pressed={filter === value} className={`${styles['library__filter']} ${filter === value ? styles['library__filter--active'] : ''}`} onClick={() => setFilter(value)}>{label}</button>
                    ))}
                </div>
                <div className={styles['library__search']}>
                    <Search size={16}/>
                    <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search your library" aria-label="Search your library"/>
                    {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search"><X size={16}/></button>}
                </div>
            </div>
            <div className={styles['library__playlists']}>
                {error && <div className={styles['library__error']} role="alert">{error}<button type="button" onClick={() => setError('')} aria-label="Dismiss error"><X size={16}/></button></div>}
                {showLiked && <section className={styles['library__section']}>
                    <div className={styles['library__label']}>COLLECTION</div>
                    {renderItem(likedItem, true)}
                </section>}
                {visibleItems.length > 0 && <section className={styles['library__section']}>
                    <div className={styles['library__label']}>SAVED ALBUMS <span>{visibleItems.length}</span></div>
                    {visibleItems.map(item => renderItem({ ...item, title: item.title || 'Untitled album', subtitle: `${item.type || 'Album'} · ${item.artist_name || 'Unknown artist'}` }))}
                </section>}
                {!showLiked && !visibleItems.length && <div className={styles['library__empty']}>
                    <Disc3 size={29}/><strong>{query ? 'No results found' : 'Nothing here yet'}</strong>
                    <p>{query ? 'Try another title or artist.' : 'Save music you love to find it here.'}</p>
                    {query ? <button type="button" onClick={() => setSearch('')}>Clear search</button> : <Link to="/" onClick={closeLibrary}>Discover music <ChevronRight size={15}/></Link>}
                </div>}
            </div>
        </aside>
    );
}
