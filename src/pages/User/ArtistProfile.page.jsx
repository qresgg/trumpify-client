import styles from './styles/artistProfilePage.module.scss';
import { Play, Pause, BadgeCheck, Music2, Disc3, MapPin, ChevronDown, ChevronUp, Settings, UserRound, RefreshCw, Plus, ArrowUpRight } from 'lucide-react';
import { MainLoadingSkeleton } from '../../shared/loaders/main.loading-skeleton';
import { hasAudio, makeQueue } from '../../hooks/global/useQueuePlayback';
import { usePlaybackControl } from '../../hooks/global/usePlaybackControl';
import { useDispatch, useSelector } from 'react-redux';
import { toggleLibraryState, toggleSongInfoState } from '../../lib/redux/pages/viewSlice';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useMusicActions } from '../../hooks/global/useMusicActions';
import { useArtistLoader } from '../../hooks/loaders/useArtistLoader';
import SongRow from "../shared/fragments/songRow.fragment";

const hasImage = (url) => typeof url === 'string' && url.trim() !== '' && url !== 'none';

function ReleaseItem({ item }) {
    const isAlbum = item.definition === 'Album';
    const cover = isAlbum ? item.cover : item.song_cover;
    const queue = useMemo(() => makeQueue(
        isAlbum ? item : { _id: `song:${item._id}`, title: item.title, type: 'single', cover },
        isAlbum ? item.songs : [item]
    ), [item, isAlbum, cover]);
    const { isPlaying, togglePlay, select } = usePlaybackControl(
        isAlbum ? queue : item,
        isAlbum ? 'album' : 'song',
        0,
        !isAlbum,
        isAlbum ? null : queue
    );
    const year = item.created_at ? new Date(item.created_at).getFullYear() : null;
    const type = isAlbum ? 'Album' : item.type?.toLowerCase() === 'album' ? 'Album track' : 'Single';
    const canPlay = queue.songs.length > 0;
    const content = (
        <>
            <div className={styles['releases__cover']}>
                {hasImage(cover) ? <img src={cover} alt="" loading="lazy"/> : <Disc3 size={44}/>}
            </div>
            <div className={styles['releases__name']} title={item.title}>{item.title}</div>
            <div className={styles['releases__meta']}>
                {Number.isFinite(year) && <>{year}<span>·</span></>}{type}
            </div>
        </>
    );

    return (
        <div className={styles['releases__item']}>
            {isAlbum ? (
                <Link to={`/page/album/${item._id}`} className={styles['releases__link']}>{content}</Link>
            ) : (
                <button type="button" className={styles['releases__link']} onClick={select}>{content}</button>
            )}
            {canPlay && <button type="button" className={styles['releases__play']} onClick={togglePlay}
                aria-label={`${isPlaying ? 'Pause' : 'Play'} ${item.title}`}>
                {isPlaying ? <Pause size={20} fill="currentColor"/> : <Play size={20} fill="currentColor"/>}
            </button>}
        </div>
    );
}

function ArtistSongRow({ song, index, queue, artist }) {
    const { isPlaying, isSelected, togglePlay, select } = usePlaybackControl(
        song, 'song', index, false, queue
    );

    return <SongRow
        song={song}
        index={index}
        playing={isPlaying}
        selected={isSelected}
        showCover={true}
        initialLike={Boolean(song.is_liked ?? song.isLiked)}
        fallbackArtist={artist.artist_name}
        onPlay={togglePlay}
        onSelect={select}
    />;
}

export default function ArtistProfilePage() {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { loading, artist, songs = [], releases = [], error, songsError, releasesError, reload } = useArtistLoader(id);
    const ownArtist = useSelector(state => state.data.artist);
    const musicPlayer = useMusicActions();
    const reduceMotion = useReducedMotion();
    const profileRef = useRef(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [filter, setFilter] = useState('All');

    const popularPlaylist = useMemo(() => artist ? makeQueue({
        _id: `artist-popular:${artist._id}`,
        type: 'artist-popular',
        title: `${artist.artist_name} — Popular songs`,
        artist_name: artist.artist_name,
        artist: artist._id,
        cover: artist.artist_avatar
    }, songs) : null, [artist, songs]);
    const { isPlaying, togglePlay } = usePlaybackControl(popularPlaylist, 'playlist');

    useEffect(() => {
        setIsExpanded(false);
        setFilter('All');
        profileRef.current?.scrollTo({ top: 0 });
    }, [id]);

    const filteredReleases = useMemo(() => releases.filter(item => {
        if (filter === 'Albums') return item.definition === 'Album';
        if (filter === 'Tracks') return item.definition === 'Song';
        return item.definition === 'Album' || item.definition === 'Song';
    }), [filter, releases]);

    if (loading) return <MainLoadingSkeleton/>;
    if (error || !artist) return (
        <div className={styles['profile']}>
            <div className={styles['profile__error']}>
                <UserRound size={40}/>
                <h2>Artist unavailable</h2>
                <p>We couldn't load this artist right now.</p>
                <button type="button" onClick={reload}><RefreshCw size={16}/> Try again</button>
            </div>
        </div>
    );

    const isOwner = Boolean(ownArtist?._id && artist?._id && String(ownArtist._id) === String(artist._id));
    const openCreatePage = () => {
        dispatch(toggleLibraryState(false));
        dispatch(toggleSongInfoState(false));
        musicPlayer.closeSelectedSong();
    };
    const region = artist.artist_region?.privacy === 'public'
        ? artist.artist_region.region
        : artist.artist_region?.privacy === undefined && artist.artist_region?.country
            ? artist.artist_region : null;
    const country = region?.country || region?.code;
    const visibleSongs = isExpanded ? songs : songs.slice(0, 5);
    const bannerStyle = hasImage(artist.artist_banner) ? { backgroundImage: `url(${artist.artist_banner})` } : undefined;

    return (
        <motion.div key={id} ref={profileRef} className={styles['profile']}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <div className={styles['profile__banner']}>
                <div className={styles['profile__bannerImage']} style={bannerStyle}/>
                <div className={styles['profile__content']}>
                    <div className={styles['profile__avatar']}>
                        {hasImage(artist.artist_avatar) ? <img src={artist.artist_avatar} alt={artist.artist_name}/> : <UserRound size={54}/>}
                    </div>
                    <div className={styles['profile__info']}>
                        <div className={styles['profile__verifiedLabel']}>
                            {artist.artist_is_verified ? <><BadgeCheck size={19}/> Verified artist</> : <><Music2 size={16}/> Artist profile</>}
                        </div>
                        <h1 className={styles['profile__artistName']}>{artist.artist_name}</h1>
                        {country && <div className={styles['profile__region']}><MapPin size={15}/>{country}</div>}
                    </div>
                </div>
            </div>

            <div className={styles['profile__section']}>
                <div className={styles['profile__actions']}>
                    <motion.button type="button" className={styles['profile__playButton']} onClick={togglePlay}
                        disabled={!popularPlaylist?.songs.length} whileTap={reduceMotion ? undefined : { scale: 0.96 }}>
                        {isPlaying ? <Pause size={23} fill="currentColor"/> : <Play size={23} fill="currentColor"/>}
                        {isPlaying ? 'Pause' : 'Play'}
                    </motion.button>
                    {isOwner && <Link to="/settings/artist" className={styles['profile__editButton']}><Settings size={17}/> Edit artist</Link>}
                </div>

                {isOwner && (
                    <section className={styles['studio']} aria-labelledby="artist-studio-heading">
                        <div className={styles['studio__heading']}>
                            <span><Plus size={15}/> ARTIST STUDIO</span>
                            <h2 id="artist-studio-heading">Create a release</h2>
                            <p>Upload your music and share it with your listeners.</p>
                        </div>
                        <div className={styles['studio__actions']}>
                            <Link to="/create/song" onClick={openCreatePage} className={styles['studio__card']}>
                                <span className={styles['studio__icon']}><Music2 size={22}/></span>
                                <span className={styles['studio__label']}>
                                    <strong>New song</strong>
                                    <small>Upload a single track</small>
                                </span>
                                <ArrowUpRight size={18} className={styles['studio__arrow']}/>
                            </Link>
                            <Link to="/create/album" onClick={openCreatePage} className={styles['studio__card']}>
                                <span className={styles['studio__icon']}><Disc3 size={22}/></span>
                                <span className={styles['studio__label']}>
                                    <strong>New album</strong>
                                    <small>Create a new collection of tracks</small>
                                </span>
                                <ArrowUpRight size={18} className={styles['studio__arrow']}/>
                            </Link>
                        </div>
                    </section>
                )}

                <div className={styles['songs']}>
                    <div className={styles['songs__heading']}>
                        <div><h2>Popular songs</h2><p>Discover tracks from {artist.artist_name}</p></div>
                        <div className={styles['songs__count']}>{songs.length} tracks</div>
                    </div>
                    {songsError ? <div className={styles['profile__empty']}>Couldn't load tracks. <button type="button" onClick={reload}>Try again</button></div> : visibleSongs.length ? (
                        <div className={styles['songs__list']}>
                            <div className={styles['songs__header']}><span>#</span><span>Title</span><span>Duration</span></div>
                            <div className={styles['songs__plate']}>
                                {visibleSongs.map((song, index) => <ArtistSongRow
                                    key={song._id}
                                    song={song}
                                    index={index}
                                    queue={popularPlaylist}
                                    artist={artist}
                                />)}
                            </div>
                            {songs.length > 5 && <button type="button" className={styles['songs__moreButton']} onClick={() => setIsExpanded(value => !value)} aria-expanded={isExpanded}>
                                {isExpanded ? <>Show less <ChevronUp size={16}/></> : <>Show all {songs.length} tracks <ChevronDown size={16}/></>}
                            </button>}
                        </div>
                    ) : <div className={styles['profile__empty']}><Music2 size={24}/> No songs yet</div>}
                </div>

                <div className={styles['releases']}>
                    <div className={styles['releases__heading']}><h2>Discography</h2><p>Explore the artist's releases</p></div>
                    <div className={styles['releases__filters']} aria-label="Filter discography">
                        {['All', 'Albums', 'Tracks'].map(name => (
                            <button type="button" key={name} onClick={() => setFilter(name)} aria-pressed={filter === name}
                                className={filter === name ? styles['releases__filter--active'] : styles['releases__filter']}>{name}</button>
                        ))}
                    </div>
                    {releasesError ? <div className={styles['profile__empty']}>Couldn't load releases. <button type="button" onClick={reload}>Try again</button></div> : filteredReleases.length ? (
                        <div className={styles['releases__grid']}>
                            {filteredReleases.map(item => <ReleaseItem key={`${item.definition}-${item._id}`} item={item}/>) }
                        </div>
                    ) : <div className={styles['profile__empty']}><Disc3 size={24}/> No releases to show</div>}
                </div>

                <div className={styles['about']}>
                    <h2>About the artist</h2>
                    <div className={styles['about__card']}>
                        <div className={styles['about__image']}>
                            {hasImage(artist.artist_avatar) ? <img src={artist.artist_avatar} alt="" loading="lazy"/> : <UserRound size={36}/>}
                        </div>
                        <div className={styles['about__content']}>
                            <h3>{artist.artist_name}</h3>
                            <p>{artist.artist_bio || 'This artist has not added a biography yet.'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
