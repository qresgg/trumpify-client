import styles from '../styles/homePage.module.scss';
import { Disc3, Music2, Play, Pause, Heart, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useMusicActions } from '../../../hooks/global/useMusicActions';
import { useLikeSong } from '../../../hooks/global/actions/useLikeSong';

export const hasImage = (url) => typeof url === 'string' && url.trim() !== '' && url !== 'none';

export const getSongArtist = (song) => {
    const features = Array.isArray(song.features) ? song.features : [];
    const names = features.filter(feat => Array.isArray(feat?.roles) && feat.roles.some(role => role?.role === 'main vocal'))
        .map(feat => feat.name).filter(Boolean);
    return names.join(', ') || song.artist_name || 'Unknown artist';
};

export const canPlaySong = (song) => Boolean(song?._id && hasImage(song.song_file));
export const getAlbumSongs = (album) => Array.isArray(album?.songs)
    ? album.songs.filter(canPlaySong) : [];

// Keep playback in the existing Redux player. The Home page owns no audio element.
export function useHomePlayback() {
    const musicPlayer = useMusicActions();
    const { isMusicPlaying } = useSelector(state => state.music);
    const { activeSong, selectedSong } = useSelector(state => state.music.song);
    const activePlaylist = useSelector(state => state.music.playlist.activePlaylist);

    const isAlbumPlaying = (album) => Boolean(isMusicPlaying && activeSong && activePlaylist?._id === album._id && getAlbumSongs(album).some(song => song._id === activeSong._id));
    const isSongPlaying = (song) => Boolean(isMusicPlaying && activeSong?._id === song._id);

    const toggleCurrent = () => {
        // The existing togglePlayback reducer prefers selectedSong over activeSong.
        // If the info panel is open, keep it aligned with the song being controlled.
        if (selectedSong && selectedSong !== activeSong) musicPlayer.selectSong(activeSong);
        musicPlayer.togglePlayback();
    };

    const playSong = (song) => {
        if (!canPlaySong(song)) return;
        if (activeSong?._id === song._id) {
            toggleCurrent();
            return;
        }
        musicPlayer.closeActivePlaylist();
        musicPlayer.closeSelectedPlaylist();
        musicPlayer.setActiveSong({ song, index: 0 });
        if (selectedSong) musicPlayer.selectSong(song);
    };

    const playAlbum = (album) => {
        const songs = getAlbumSongs(album);
        if (!songs.length) return;
        if (activePlaylist?._id === album._id && activeSong && songs.some(song => song._id === activeSong._id)) {
            toggleCurrent();
            return;
        }
        const playlist = { ...album, songs };
        musicPlayer.selectPlaylist(playlist);
        musicPlayer.setActivePlaylist(playlist);
        musicPlayer.setActiveSong({ song: songs[0], index: 0 });
        if (selectedSong) musicPlayer.selectSong(songs[0]);
    };

    return { isAlbumPlaying, isSongPlaying, playSong, playAlbum, selectSong: musicPlayer.selectSong };
}

export function Cover({ url, className, type = 'album' }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [url]);
    return (
        <div className={className}>
            {hasImage(url) && !failed ? (
                <img src={url} alt="" loading="lazy" onError={() => setFailed(true)}/>
            ) : type === 'album' ? <Disc3 aria-hidden="true"/> : <Music2 aria-hidden="true"/>}
        </div>
    );
}

export function FeaturedAlbum({ album, player }) {
    const playing = album && player.isAlbumPlaying(album);
    return (
        <div className={styles['hero']}>
            <div className={styles['hero__content']}>
                <div className={styles['hero__eyebrow']}><span/> {album ? 'LATEST RELEASE' : 'TRUMPIFY / DISCOVER'}</div>
                <h2>{album?.title || 'Find your next favorite.'}</h2>
                <p>{album ? `${album.artist_name || 'Unknown artist'} · ${album.type || 'Album'}` : 'Explore new albums and tracks from the community.'}</p>
                {album && <div className={styles['hero__actions']}>
                    <button type="button" className={styles['hero__play']} disabled={!getAlbumSongs(album).length}
                        onClick={() => player.playAlbum(album)}>
                        {playing ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor"/>}
                        {playing ? 'Pause' : 'Play album'}
                    </button>
                    <Link to={`/page/album/${album._id}`} className={styles['hero__link']}>View album</Link>
                </div>}
            </div>
            <Cover url={album?.cover} className={styles['hero__cover']}/>
        </div>
    );
}

export function CatalogStatus({ loading, error, empty, onRetry, type }) {
    if (loading) return <div className={styles['catalog__skeletons']} aria-label={`Loading ${type}`} aria-busy="true">
        {Array.from({ length: 4 }, (_, index) => <div key={index} className={styles['catalog__skeleton']}/>)}
    </div>;
    if (error) return <div className={styles['catalog__status']} role="alert">
        <Music2 size={23}/><span>Couldn't load {type}.</span>
        <button type="button" onClick={onRetry}><RefreshCw size={15}/> Try again</button>
    </div>;
    if (empty) return <div className={styles['catalog__status']}><Disc3 size={25}/><span>No {type} yet.</span></div>;
    return null;
}

function AlbumCard({ album, player }) {
    const playing = player.isAlbumPlaying(album);
    const year = album.created_at ? new Date(album.created_at).getFullYear() : null;
    return (
        <article className={styles['album']}>
            <Link to={`/page/album/${album._id}`} className={styles['album__link']}>
                <Cover url={album.cover} className={styles['album__cover']}/>
                <div className={styles['album__title']} title={album.title}>{album.title}</div>
                <div className={styles['album__artist']}>{album.artist_name || 'Unknown artist'}</div>
                <div className={styles['album__meta']}>{Number.isFinite(year) ? `${year} · ` : ''}{album.type || 'Album'}</div>
            </Link>
            <button type="button" className={`${styles['album__play']} ${playing ? styles['album__play--active'] : ''}`}
                aria-label={`${playing ? 'Pause' : 'Play'} ${album.title}`}
                disabled={!getAlbumSongs(album).length} onClick={() => player.playAlbum(album)}>
                {playing ? <Pause size={20} fill="currentColor"/> : <Play size={20} fill="currentColor"/>}
            </button>
        </article>
    );
}

export function AlbumShelf({ albums, expanded, player }) {
    const shelfRef = useRef(null);
    const [canScroll, setCanScroll] = useState({ left: false, right: false });
    useEffect(() => {
        const shelf = shelfRef.current;
        if (!shelf || expanded) return;
        const update = () => setCanScroll({ left: shelf.scrollLeft > 2, right: shelf.scrollLeft + shelf.clientWidth < shelf.scrollWidth - 2 });
        update();
        shelf.addEventListener('scroll', update, { passive: true });
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
        observer?.observe(shelf);
        window.addEventListener('resize', update);
        return () => {
            shelf.removeEventListener('scroll', update);
            observer?.disconnect();
            window.removeEventListener('resize', update);
        };
    }, [albums, expanded]);

    const move = (direction) => {
        const shelf = shelfRef.current;
        if (!shelf) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        shelf.scrollBy({ left: shelf.clientWidth * 0.85 * direction, behavior: reduced ? 'auto' : 'smooth' });
    };

    return (
        <div className={styles['shelf']}>
            {!expanded && (canScroll.left || canScroll.right) && <div className={styles['shelf__controls']}>
                <button type="button" aria-label="Previous albums" disabled={!canScroll.left} onClick={() => move(-1)}><ChevronLeft size={20}/></button>
                <button type="button" aria-label="Next albums" disabled={!canScroll.right} onClick={() => move(1)}><ChevronRight size={20}/></button>
            </div>}
            <div ref={shelfRef} className={styles[expanded ? 'shelf__grid' : 'shelf__track']}>
                {albums.map(album => <AlbumCard key={album._id} album={album} player={player}/>)}
            </div>
        </div>
    );
}

function SongRow({ song, index, player }) {
    const { isLiked, isLoading, toggleLike } = useLikeSong(song._id, song.is_liked ?? song.isLiked);
    const playing = player.isSongPlaying(song);
    const hasLikeState = typeof (song.is_liked ?? song.isLiked) === 'boolean';
    return (
        <article className={`${styles['track']} ${playing ? styles['track--active'] : ''}`}>
            <button type="button" className={styles['track__play']} disabled={!canPlaySong(song)}
                aria-label={`${playing ? 'Pause' : 'Play'} ${song.title}`} onClick={() => player.playSong(song)}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                {playing ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor"/>}
            </button>
            <button type="button" className={styles['track__info']} onClick={() => player.selectSong(song)}>
                <Cover url={song.song_cover} type="song" className={styles['track__cover']}/>
                <div className={styles['track__details']}>
                    <div className={styles['track__title']} title={song.title}>{song.title}</div>
                    <div className={styles['track__artist']}>{song.is_explicit && <span className={styles['track__explicit']}>E</span>}{getSongArtist(song)}</div>
                </div>
            </button>
            {hasLikeState && <button type="button" className={`${styles['track__like']} ${isLiked ? styles['track__like--active'] : ''}`}
                aria-pressed={Boolean(isLiked)} aria-label={isLiked ? 'Unlike song' : 'Like song'} disabled={isLoading} onClick={toggleLike}>
                <Heart size={19} fill={isLiked ? 'currentColor' : 'none'}/>
            </button>}
            <span className={styles['track__duration']}>{song.duration || '—'}</span>
        </article>
    );
}

export function SongList({ songs, player }) {
    return <div className={styles['tracks']}>
        <div className={styles['tracks__header']}><span># / Title</span><span>Duration</span></div>
        {songs.map((song, index) => <SongRow key={song._id} song={song} index={index} player={player}/>)}
    </div>;
}
