import styles from './styles/playlistPage.module.scss';
import { Disc3, Heart, Music2, Play, Pause, Search, X, RefreshCw, ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { usePlaylistLoader } from '../../hooks/loaders/usePlaylistLoader';
import { useMusicActions } from '../../hooks/global/useMusicActions';
import { useLikeAlbum } from '../../hooks/global/actions/useLikeAlbum';
import { useLikeSong } from '../../hooks/global/actions/useLikeSong';
import SongRow from '../shared/fragments/songRow.fragment';
import {getArtist} from "../shared/lib/getInfo.lib";
import Cover from "../shared/fragments/cover.fragment";
import {hasCover} from "../shared/validation/hasCover";
import {usePlaybackControl} from "../../hooks/global/usePlaybackControl";
import {canPlay} from "../shared/validation/canPlay";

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
    const { isPlaying, togglePlay } = usePlaybackControl(playlist, 'playlist');

    const isMusicPlaying = useSelector(state => state.music.isMusicPlaying);
    const user = useSelector(state => state.data.user);
    const likes = useSelector(state => state.likes?.songs);
    const likesLoading = useSelector(state => state.likes?.loading);
    const [search, setSearch] = useState('');
    const ownCollection = liked && String(user?.user_library) === String(playlist._id);
    const allSongs = playlist.songs.filter(song => song?._id).map(song => {

        const isLiked = likes?.[song._id] ?? (ownCollection ? true : song.is_liked ?? song.isLiked);
        return typeof isLiked === 'boolean' ? { ...song, is_liked: isLiked } : song;
    });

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

    return <div className={styles['playlist']}>
        <div className={`${styles['playlist__hero']} ${liked ? styles['playlist__hero--liked'] : ''}`}>
            <div className={styles['playlist__eyebrow']}>
                {liked ? <Heart size={15}/> : <Disc3 size={15}/>} {liked ? 'MUSIC COLLECTION' : 'TRUMPIFY / RELEASE'}
            </div>
            <div className={styles['playlist__title']}>
                <Cover url={playlist.cover} liked={liked} hasCover={hasCover} />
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
                <button type="button" className={styles['playlist__play']} onClick={() => togglePlay()} disabled={!playable.length && !(samePlaylist && activeSong)}>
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
                {visibleSongs.map(song => <SongRow song={song} key={song.id} index={songs.indexOf(song)}
                                                   playing={Boolean(isMusicPlaying && activeSong?._id === song._id)}
                                                   selected={selectedSong?._id === song._id}
                                                   showCover={liked}
                                                   initialLike={liked ? song.is_liked ?? song.isLiked : Boolean(song.is_liked ?? song.isLiked)}
                                                   fallbackArtist={!liked ? artist : ''}
                                                   onPlay={() => togglePlay()}
                                                   onSelect={() => musicPlayer.selectSong(song)}
                />)}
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
