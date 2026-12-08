import styles from './styles/playlistPage.module.scss';
import { Disc3, Heart, Music2, Play, Pause, Search, X, RefreshCw, ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { usePlaylistLoader } from '../../hooks/loaders/usePlaylistLoader';
import { useMusicActions } from '../../hooks/global/useMusicActions';
import { useLikeAlbum } from '../../hooks/global/actions/useLikeAlbum';
import { useLikeSong } from '../../hooks/global/actions/useLikeSong';

const hasCover = url => typeof url === 'string' && url.trim() && url !== 'none';
const canPlay = song => Boolean(song?._id && hasCover(song.song_file));

const getArtist = song => {
    const features = Array.isArray(song.features) ? song.features : [];
    return features.filter(feat => Array.isArray(feat?.roles) && feat.roles.some(role => role?.role === 'main vocal'))
        .map(feat => feat.name).filter(Boolean).join(', ') || song.artist_name || '';
};

function Cover({ url, liked = false, small = false }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [url]);
    return <div className={`${styles['cover']} ${small ? styles['cover--small'] : ''} ${liked ? styles['cover--liked'] : ''}`}>
        {liked ? <Heart fill="currentColor" aria-hidden="true"/> : hasCover(url) && !failed
            ? <img src={url} alt="" onError={() => setFailed(true)}/>
            : small ? <Music2 aria-hidden="true"/> : <Disc3 aria-hidden="true"/>}
    </div>;
}

function AlbumLike({ album }) {
    const { isLiked, isLoading, toggleLike, error } = useLikeAlbum(album._id, Boolean(album.is_liked ?? album.isLiked));
    return <div className={styles['albumLike']}>
        <button type="button" className={`${styles['playlist__save']} ${isLiked ? styles['playlist__save--active'] : ''}`}
            onClick={toggleLike} disabled={isLoading} aria-pressed={Boolean(isLiked)}>
            <Heart size={19} fill={isLiked ? 'currentColor' : 'none'}/>
            {isLiked ? 'Saved' : 'Save album'}
        </button>
        {error && <span role="alert" className={styles['playlist__error']}>{error}</span>}
    </div>;
}

function SongRow({ song, index, playing, selected, showCover, initialLike, onPlay, onSelect, fallbackArtist }) {
    const { isLiked, isLoading, toggleLike } = useLikeSong(song._id, initialLike);
    return <article className={`${styles['track']} ${playing ? styles['track--playing'] : ''} ${selected ? styles['track--selected'] : ''}`}>
        <button type="button" className={styles['track__play']} disabled={!canPlay(song)} onClick={onPlay}
            aria-label={`${playing ? 'Pause' : 'Play'} ${song.title || 'song'}`}>
            <span>{index + 1}</span>
            {playing ? <Pause size={17} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}
        </button>
        <button type="button" className={styles['track__info']} onClick={onSelect} aria-label={`Show information for ${song.title || 'song'}`}>
            {showCover && <Cover url={song.song_cover} small/>}
            <div className={styles['track__details']}>
                <span className={styles['track__title']}>{song.title || 'Untitled track'}</span>
                <span className={styles['track__artist']}>
                    {song.is_explicit && <span className={styles['track__explicit']}>E</span>}
                    {getArtist(song) || fallbackArtist || 'Unknown artist'}
                </span>
            </div>
        </button>
        {typeof initialLike === 'boolean' && <button type="button" className={`${styles['track__like']} ${isLiked ? styles['track__like--active'] : ''}`}
            onClick={toggleLike} disabled={isLoading} aria-pressed={Boolean(isLiked)} aria-label={isLiked ? 'Unlike song' : 'Like song'}>
            <Heart size={19} fill={isLiked ? 'currentColor' : 'none'}/>
        </button>}
        <span className={styles['track__duration']}>{song.duration || '—'}</span>
    </article>;
}

export default function PlaylistPage({ type }) {
    const { id } = useParams();
    const { loading, playlist, error, reload } = usePlaylistLoader(id, type);
    return <div className={styles['forYou']}>
        {loading ? <div className={styles['playlist__loading']} aria-busy="true" aria-label="Loading collection">
            <div className={styles['skeletonHero']}/>
            {[0, 1, 2, 3, 4].map(index => <div key={index} className={styles['skeletonTrack']}/>)}
        </div> : error || !playlist ? <div className={styles['playlist__empty']} role="alert">
            <Disc3 size={36}/><h2>Couldn't load this collection</h2><p>Check your connection and try again.</p>
            <button type="button" className={styles['playlist__save']} onClick={reload}><RefreshCw size={17}/> Try again</button>
            <Link to="/" className={styles['playlist__back']}><ArrowLeft size={16}/> Back to home</Link>
        </div> : <PlaylistContent key={`${type}:${id}`} playlist={playlist} liked={type === 'liked'} reload={reload}/>}
    </div>;
}

function PlaylistContent({ playlist, liked, reload }) {
    const musicPlayer = useMusicActions();
    const { activeSong, selectedSong } = useSelector(state => state.music.song);
    const activePlaylist = useSelector(state => state.music.playlist.activePlaylist);
    const isMusicPlaying = useSelector(state => state.music.isMusicPlaying);
    const user = useSelector(state => state.data.user);
    const likes = useSelector(state => state.likes?.songs);
    const likesLoading = useSelector(state => state.likes?.loading);
    const [search, setSearch] = useState('');
    const ownCollection = liked && String(user?.user_library) === String(playlist._id);
    const allSongs = playlist.songs.filter(song => song?._id).map(song => {
        // LikedCollection returns raw songs without the current user's like flag.
        const isLiked = likes?.[song._id] ?? (ownCollection ? true : song.is_liked ?? song.isLiked);
        return typeof isLiked === 'boolean' ? { ...song, is_liked: isLiked } : song;
    });
    // Remove unliked tracks from your own collection only after the request settles.
    const songs = ownCollection ? allSongs.filter(song => likes?.[song._id] !== false || likesLoading?.[song._id]) : allSongs;
    const playable = songs.filter(canPlay);
    const samePlaylist = activePlaylist?._id === playlist._id;
    const playing = Boolean(samePlaylist && isMusicPlaying && activeSong);
    const query = search.trim().toLowerCase();
    const visibleSongs = songs.filter(song => `${song.title || ''} ${getArtist(song)}`.toLowerCase().includes(query));
    const date = new Date(playlist.created_at || '');
    const year = Number.isFinite(date.getTime()) ? date.getFullYear() : null;
    const title = liked ? 'Liked songs' : playlist.title || 'Untitled album';
    const artist = liked ? playlist.user_name || (ownCollection && user?.user_name) || 'Collection' : playlist.artist_name || 'Unknown artist';

    const play = (song = null) => {
        if (song && !canPlay(song)) return;
        if (samePlaylist && activeSong && (!song || activeSong._id === song._id)) {
            if (selectedSong && selectedSong !== activeSong) musicPlayer.selectSong(activeSong);
            musicPlayer.togglePlayback();
            return;
        }
        const nextSong = song || playable[0];
        if (!nextSong) return;
        const queue = { ...playlist, songs: playable };
        const index = playable.findIndex(item => item._id === nextSong._id);
        // The existing reducer can replace activePlaylist from selectedPlaylist.
        musicPlayer.selectPlaylist(queue);
        musicPlayer.setActiveSong({ song: nextSong, index });
        musicPlayer.setActivePlaylist(queue);
        if (selectedSong) musicPlayer.selectSong(nextSong);
    };

    return <div className={styles['playlist']}>
        <div className={`${styles['playlist__hero']} ${liked ? styles['playlist__hero--liked'] : ''}`}>
            <div className={styles['playlist__eyebrow']}>
                {liked ? <Heart size={15}/> : <Disc3 size={15}/>} {liked ? 'MUSIC COLLECTION' : 'TRUMPIFY / RELEASE'}
            </div>
            <div className={styles['playlist__title']}>
                <Cover url={playlist.cover} liked={liked}/>
                <div className={styles['playlist__info']}>
                    <span className={styles['playlist__type']}>{liked ? 'Collection' : playlist.type || 'Album'}</span>
                    <h1>{title}</h1>
                    <div className={styles['playlist__meta']}>
                        {!liked && playlist.artist ? <Link to={`/page/artist/${playlist.artist?._id || playlist.artist}`}>{artist}</Link> : <strong>{artist}</strong>}
                        {!liked && year && <span>· {year}</span>}
                        <span>· {songs.length} {songs.length === 1 ? 'song' : 'songs'}</span>
                    </div>
                    <p>{liked ? 'Favorite tracks, in one place.' : 'Discover the release, save it to your library and listen anytime.'}</p>
                </div>
            </div>
            <div className={styles['playlist__actions']}>
                <button type="button" className={styles['playlist__play']} onClick={() => play()} disabled={!playable.length && !(samePlaylist && activeSong)}>
                    {playing ? <Pause size={21} fill="currentColor"/> : <Play size={21} fill="currentColor"/>}
                    {playing ? 'Pause' : 'Play all'}
                </button>
                {liked ? <button type="button" className={styles['playlist__save']} onClick={reload}><RefreshCw size={17}/> Refresh</button> : <AlbumLike album={playlist}/>}
            </div>
        </div>
        <section className={styles['playlist__songs']}>
            <div className={styles['playlist__sectionHeader']}>
                <div><h2>{liked && ownCollection ? 'Your tracks' : 'Tracklist'}</h2><p>{visibleSongs.length} of {songs.length} tracks</p></div>
                <div className={styles['playlist__search']}>
                    <Search size={17}/><input aria-label="Find a track" placeholder="Find a track" value={search} onChange={event => setSearch(event.target.value)}/>
                    {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search"><X size={16}/></button>}
                </div>
            </div>
            <div className={styles['playlist__songList']}>
                <div className={styles['playlist__header']}><span>#</span><span>Title</span><span>Duration</span></div>
                {visibleSongs.map(song => <SongRow key={song._id} song={song} index={songs.indexOf(song)}
                    playing={Boolean(isMusicPlaying && activeSong?._id === song._id)} selected={selectedSong?._id === song._id}
                    showCover={liked} initialLike={liked ? song.is_liked ?? song.isLiked : Boolean(song.is_liked ?? song.isLiked)}
                    fallbackArtist={!liked ? artist : ''} onPlay={() => play(song)} onSelect={() => musicPlayer.selectSong(song)}/>)}
                {!visibleSongs.length && <div className={styles['playlist__empty']}>
                    {query ? <Search size={30}/> : liked ? <Heart size={30}/> : <Music2 size={30}/>}
                    <h3>{query ? 'No matching tracks' : liked ? 'No liked songs yet' : 'No songs available'}</h3>
                    <p>{query ? 'Try a different song or artist name.' : liked ? 'Save songs you enjoy and find them here.' : 'Tracks will appear here when available.'}</p>
                    {query ? <button type="button" className={styles['playlist__save']} onClick={() => setSearch('')}>Clear search</button> : liked && <Link to="/" className={styles['playlist__back']}>Discover music</Link>}
                </div>}
            </div>
            {!liked && (year || playlist.record_label) && <div className={styles['playlist__footer']}>
                {year && <p>{date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>}
                {playlist.record_label && <p>© {year || ''} {playlist.record_label}.</p>}
            </div>}
        </section>
    </div>;
}
