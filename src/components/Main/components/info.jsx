import styles from './styles/info.module.scss';

import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Heart, Music2, Play, Pause, SkipBack, SkipForward, Repeat, ArrowUpRight, Mic2, ChevronDown } from 'lucide-react';

import { findContent, searchContent } from '../../../services/search/searchService';
import { useMusicActions } from '../../../hooks/global/useMusicActions';
import { useLikeSong } from '../../../hooks/global/actions/useLikeSong';
import { useFooterProgress, formatAudioTime } from '../../Footer/hooks/useFooterAudio';

const getFeatures = (song) => Array.isArray(song?.features) ? song.features.filter(Boolean) : [];
const getRoles = (feature) => Array.isArray(feature?.roles) ? feature.roles.map(role => role?.role).filter(Boolean) : [];
const getVocals = (song) => getFeatures(song).filter(feat => getRoles(feat).includes('main vocal') && feat.name);
const getArtistName = (song) => getVocals(song).map(feat => feat.name).join(', ') || song?.artist_name || 'Unknown artist';
const hasImage = (url) => typeof url === 'string' && url.trim() !== '' && url !== 'none';
const canPlay = (song) => Boolean(song?._id && hasImage(song.song_file));

function Cover({ url, className, title, artist = false }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [url]);

    return (
        <div className={className}>
            {hasImage(url) && !failed
                ? <img src={url} alt={title || ''} onError={() => setFailed(true)}/>
                : artist ? <Mic2 aria-hidden="true"/> : <Music2 aria-hidden="true"/>}
        </div>
    );
}

// Keep using the existing Redux player, but distinguish selected and active songs.
export function useInfoPlayback(selectedSong) {
    const musicPlayer = useMusicActions();
    const { isMusicPlaying, currentIndex } = useSelector(state => state.music);
    const { activeSong } = useSelector(state => state.music.song);
    const { activePlaylist, selectedPlaylist } = useSelector(state => state.music.playlist);
    const isActive = Boolean(selectedSong?._id && selectedSong._id === activeSong?._id);
    const activeQueue = Array.isArray(activePlaylist?.songs) ? activePlaylist.songs : [];
    const activeIndex = activeQueue.findIndex(song => song?._id === activeSong?._id);
    const hasQueue = isActive && activeIndex >= 0;
    const nextSong = hasQueue ? activeQueue[activeIndex + 1] : null;

    const togglePlay = () => {
        if (!canPlay(selectedSong)) return;
        if (isActive) {
            // togglePlayback uses selectedSong; align the objects before toggling.
            if (selectedSong !== activeSong) musicPlayer.selectSong(activeSong);
            musicPlayer.togglePlayback();
            return;
        }

        const selectedQueue = Array.isArray(selectedPlaylist?.songs) ? selectedPlaylist.songs : [];
        const selectedIndex = selectedQueue.findIndex(song => song?._id === selectedSong._id);
        const playlist = selectedIndex >= 0 ? selectedPlaylist : activePlaylist;
        const queue = selectedIndex >= 0 ? selectedQueue : activeQueue;
        const index = queue.findIndex(song => song?._id === selectedSong._id);
        if (index >= 0) {
            musicPlayer.setActivePlaylist(playlist);
        } else {
            musicPlayer.closeActivePlaylist();
        }
        musicPlayer.setActiveSong({ song: selectedSong, index: index >= 0 ? index : 0 });
    };

    const moveTrack = (direction) => {
        if (!hasQueue) return;
        const index = activeIndex + direction;
        const track = activeQueue[index];
        if (!canPlay(track)) return;
        // Keep the displayed song and actual playing song aligned.
        if (activeIndex === currentIndex) {
            if (direction < 0) musicPlayer.prevSong();
            else musicPlayer.nextSong();
            musicPlayer.selectSong(track);
        } else {
            musicPlayer.setActiveSong({ song: track, index });
            musicPlayer.selectSong(track);
        }
    };

    return {
        isActive,
        isPlaying: isActive && isMusicPlaying,
        playlist: isActive ? activePlaylist : selectedPlaylist,
        nextSong: canPlay(nextSong) ? nextSong : null,
        hasPrevious: hasQueue && canPlay(activeQueue[activeIndex - 1]),
        hasNext: hasQueue && canPlay(nextSong),
        togglePlay,
        moveTrack
    };
}

function InfoControls({ audioRef, song, player }) {
    const { currentTime, duration, seek } = useFooterProgress(audioRef);
    const [loop, setLoop] = useState(false);
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const update = () => setLoop(audio.loop);
        const observer = new MutationObserver(update);
        observer.observe(audio, { attributes: true, attributeFilter: ['loop'] });
        update();
        return () => observer.disconnect();
    }, [audioRef]);

    const toggleLoop = () => {
        if (!audioRef.current) return;
        audioRef.current.loop = !audioRef.current.loop;
        setLoop(audioRef.current.loop);
    };

    const position = player.isActive && duration > 0
        ? Math.max(0, Math.min(currentTime, duration)) : 0;
    const progress = player.isActive && duration > 0 ? position / duration : 0;
    // The thumb moves between its radius and the width minus its radius.
    const thumbOffset = 7 - progress * 14;
    const endTime = player.isActive && duration > 0 ? formatAudioTime(duration) : song.duration || '0:00';

    return (
        <div className={styles['songController']}>
            <div className={styles['songController__progress']}>
                <input type="range" aria-label="Playback position" min="0" max={player.isActive && duration > 0 ? duration : 1}
                    step="any" value={position} disabled={!player.isActive || !duration}
                    onChange={event => seek(event.target.value)}
                    style={{ '--progress': `${progress * 100}%`, '--thumb-offset': `${thumbOffset}px` }}/>
                <div className={styles['songController__time']}>
                    <span>{formatAudioTime(position)}</span><span>{endTime}</span>
                </div>
            </div>
            <div className={styles['songController__buttons']}>
                <button type="button" className={styles['songController__button']} disabled={!player.hasPrevious}
                    onClick={() => player.moveTrack(-1)} title="Previous song" aria-label="Previous song"><SkipBack size={22} fill="currentColor"/></button>
                <button type="button" className={styles['songController__play']} disabled={!canPlay(song)}
                    onClick={player.togglePlay} title={player.isPlaying ? 'Pause' : 'Play'} aria-label={player.isPlaying ? 'Pause' : 'Play'}>
                    {player.isPlaying ? <Pause size={25} fill="currentColor"/> : <Play size={25} fill="currentColor"/>}
                </button>
                <button type="button" className={styles['songController__button']} disabled={!player.hasNext}
                    onClick={() => player.moveTrack(1)} title="Next song" aria-label="Next song"><SkipForward size={22} fill="currentColor"/></button>
                <button type="button" className={`${styles['songController__button']} ${loop ? styles['songController__button--active'] : ''}`}
                    onClick={toggleLoop} title="Repeat song" aria-label="Repeat song" aria-pressed={loop}><Repeat size={18}/></button>
            </div>
        </div>
    );
}

function SongDetails({ selectedSong, audioRef, closeInfo }) {
    const navigate = useNavigate();
    const player = useInfoPlayback(selectedSong);
    const { isLiked, isLoading, toggleLike } = useLikeSong(selectedSong._id, selectedSong.is_liked ?? selectedSong.isLiked);
    const [songArtist, setSongArtist] = useState(null);
    const [artistLoading, setArtistLoading] = useState(false);
    const [artistError, setArtistError] = useState(false);
    const [showBio, setShowBio] = useState(false);
    const artistId = selectedSong.artist?._id ?? selectedSong.artist;
    const features = getFeatures(selectedSong);
    const vocals = getVocals(selectedSong);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        let cancelled = false;
        setSongArtist(null);
        setArtistError(false);
        setShowBio(false);
        if (!artistId) {
            setArtistLoading(false);
            return;
        }
        setArtistLoading(true);
        const fetchArtist = async () => {
            try {
                const response = await findContent('Artist', artistId);
                if (!cancelled) setSongArtist(response?._id ? response : null);
            } catch (error) {
                if (!cancelled) setArtistError(true);
                console.error('Artist info error:', error);
            } finally {
                if (!cancelled) setArtistLoading(false);
            }
        };
        fetchArtist();
        return () => { cancelled = true; };
    }, [artistId]);

    const openArtist = async (feature) => {
        try {
            const featureId = feature.artist?._id ?? feature.artist;
            const artist = featureId ? { _id: featureId } : songArtist?.artist_name === feature.name
                ? songArtist : await searchContent('Artist', feature.name);
            if (artist?._id) {
                closeInfo();
                navigate(`/page/artist/${artist._id}`);
            }
        } catch (error) { console.error('Artist navigation error:', error); }
    };

    const albumName = player.playlist?.songs?.some?.(song => song?._id === selectedSong._id)
        ? player.playlist.title : null;

    return (
        <motion.div className={styles['song__content']}
            initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduceMotion ? 0 : 0.2 }}>
            <Cover url={selectedSong.song_cover} title={`${selectedSong.title || 'Song'} cover`} className={styles['song__imageWrapper']}/>
            <div className={styles['song__title']}>
                <div className={styles['song__titleContent']}>
                    <div className={styles['song__eyebrow']}>
                        {player.isPlaying && <span className={styles['song__playing']}><i/><i/><i/></span>}
                        {player.isPlaying ? 'NOW PLAYING' : albumName || 'SONG'}
                    </div>
                    <div className={styles['song__name']}>{selectedSong.title || 'Untitled song'}</div>
                    <div className={styles['song__artists']}>
                        {selectedSong.is_explicit && <span className="explicit">E</span>}
                        {vocals.length ? vocals.map((feat, index) => (
                            <span key={feat._id || feat.id || index}>
                                <button type="button" onClick={() => openArtist(feat)}>{feat.name}</button>
                                {index < vocals.length - 1 ? ', ' : ''}
                            </span>
                        )) : getArtistName(selectedSong)}
                    </div>
                </div>
                <button type="button" className={`${styles['song__likeButton']} ${isLiked ? styles['song__likeButton--liked'] : ''}`}
                    onClick={toggleLike} disabled={isLoading || !selectedSong._id} aria-pressed={Boolean(isLiked)}
                    aria-label={isLiked ? 'Unlike song' : 'Like song'} title={isLiked ? 'Unlike song' : 'Like song'}>
                    <Heart size={23} fill={isLiked ? 'currentColor' : 'none'}/>
                </button>
            </div>
            <InfoControls audioRef={audioRef} song={selectedSong} player={player}/>

            <section className={styles['song__details']}>
                <div className={styles['song__creditsHeader']}><h3>About the artist</h3></div>
                {artistLoading ? <div className={styles['song__skeleton']} aria-label="Loading artist"/> : songArtist ? (
                    <div className={styles['song__artist']}>
                        <Link to={`/page/artist/${songArtist._id}`} onClick={closeInfo} className={styles['song__artistLink']}>
                            <Cover url={songArtist.artist_avatar} title={songArtist.artist_name} artist className={styles['song__artistPreview']}/>
                            <div className={styles['song__artistDetails']}>
                                <div className={styles['song__artistName']}>{songArtist.artist_name || getArtistName(selectedSong)}</div>
                                <span>View artist profile <ArrowUpRight size={13}/></span>
                            </div>
                        </Link>
                        {songArtist.artist_bio && <>
                            <p className={`${styles['song__artistBio']} ${showBio ? styles['song__artistBio--expanded'] : ''}`}>{songArtist.artist_bio}</p>
                            {songArtist.artist_bio.length > 120 && <button type="button" className={styles['song__textButton']}
                                aria-expanded={showBio} onClick={() => setShowBio(value => !value)}>{showBio ? 'Show less' : 'Read more'} <ChevronDown size={14} style={{ transform: showBio ? 'rotate(180deg)' : 'none' }}/></button>}
                        </>}
                    </div>
                ) : <p className={styles['song__empty']}>{artistError ? 'Could not load artist information.' : 'Artist information is not available.'}</p>}
            </section>

            <section className={styles['song__details']}>
                <div className={styles['song__creditsHeader']}><h3>Credits</h3><span>{features.length || ''}</span></div>
                {features.length ? features.map((feat, index) => (
                    <div className={styles['song__feature']} key={feat._id || feat.id || index}>
                        <div className={styles['song__featureName']}>{feat.name || 'Unknown contributor'}</div>
                        <div className={styles['song__featureRoles']}>{getRoles(feat).join(', ') || 'Contributor'}</div>
                    </div>
                )) : <p className={styles['song__empty']}>No credits available.</p>}
            </section>

            {player.nextSong && <section className={styles['song__details']}>
                <div className={styles['song__creditsHeader']}><h3>Next in queue</h3></div>
                <button type="button" className={styles['song__next']} onClick={() => player.moveTrack(1)} aria-label={`Next song: ${player.nextSong.title}`}>
                    <Cover url={player.nextSong.song_cover} className={styles['song__nextCover']}/>
                    <span className={styles['song__nextInfo']}><strong>{player.nextSong.title}</strong><small>{getArtistName(player.nextSong)}</small></span>
                    <SkipForward size={18}/>
                </button>
            </section>}
        </motion.div>
    );
}

export default function Info({ audioRef }) {
    const musicPlayer = useMusicActions();
    const { selectedSong } = useSelector(state => state.music.song);
    const reduceMotion = useReducedMotion();
    const closeInfo = () => musicPlayer.closeSelectedSong();

    return (
        <AnimatePresence initial={false}>
            {selectedSong && <motion.aside className={styles['song']} key="song-info" aria-label="Song information"
                initial={reduceMotion ? false : { opacity: 0, clipPath: 'inset(0% 0% 0% 100%)' }}
                animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={reduceMotion ? { opacity: 0, pointerEvents: 'none' } : {
                    opacity: 0, clipPath: 'inset(0% 0% 0% 100%)', pointerEvents: 'none'
                }}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}>
                <div className={styles['song__header']}>
                    <div className={styles['song__headerLabel']}><Music2 size={17}/><span>Song information</span></div>
                    <button type="button" className={styles['song__closeInfo']} onClick={closeInfo} aria-label="Close song information" title="Close"><X size={20}/></button>
                </div>
                <SongDetails key={selectedSong._id} selectedSong={selectedSong} audioRef={audioRef} closeInfo={closeInfo}/>
            </motion.aside>}
        </AnimatePresence>
    );
}
