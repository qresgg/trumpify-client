import styles from '../footer.module.scss';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Music2 } from 'lucide-react';
import { redirectFromFeature } from '../../../utils/helpful/getRedirection';
import { useMusicActions } from '../../../hooks/global/useMusicActions';
import { useLikeSong } from '../../../hooks/global/actions/useLikeSong';

function LikeButton({ song }) {
    const { isLiked, isLoading, toggleLike } = useLikeSong(song._id, song.is_liked);

    return (
        <button type="button"
                className={`${styles.activeSong__likeState} ${isLiked ? styles['activeSong__likeState--liked'] : ''}`}
                title={isLiked ? 'Unlike song' : 'Like song'}
                aria-label={isLiked ? 'Unlike song' : 'Like song'}
                aria-pressed={Boolean(isLiked)}
                disabled={isLoading}
                onClick={toggleLike}>
            <Heart size={20} fill={isLiked ? 'currentColor' : 'none'}/>
        </button>
    );
}

export function ActiveSong() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const musicPlayer = useMusicActions();
    const { activeSong } = useSelector(state => state.music.song);
    const { isMusicPlaying } = useSelector(state => state.music);
    const reduceMotion = useReducedMotion();
    const artists = activeSong?.features?.filter(feat => feat.roles?.some(role => role.role === 'main vocal')) || [];

    return (
        <div className={styles.activeSong__container}>
            <AnimatePresence mode="wait" initial={false}>
                <motion.button type="button" key={activeSong?._id || 'empty'}
                    className={styles.activeSong__cover}
                    initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.15 }}
                    onClick={() => activeSong && musicPlayer.selectSong(activeSong)}
                    disabled={!activeSong} aria-label="Open now playing">
                    {activeSong?.song_cover ? <img src={activeSong.song_cover} alt=""/> : <Music2 size={24}/>}
                </motion.button>
            </AnimatePresence>
            <div className={styles.activeSong__info}>
                <button type="button" className={styles.activeSong__title}
                    title={activeSong?.title} disabled={!activeSong}
                    onClick={() => activeSong && musicPlayer.selectSong(activeSong)}>
                    {activeSong?.title || 'Nothing playing'}
                </button>
                <div className={styles.activeSong__feature}>
                    {artists.length ? artists.map((feat, index) => (
                        <span key={feat.id || feat._id || index}>
                            <button type="button" onClick={() => redirectFromFeature('Artist', feat.name, dispatch, navigate)}>{feat.name}</button>
                            {index < artists.length - 1 && ', '}
                        </span>
                    )) : (activeSong ? 'Now playing' : 'Choose a song to get started')}
                </div>
            </div>
            {activeSong && <LikeButton key={activeSong._id} song={activeSong}/>}
            {activeSong && isMusicPlaying && <div className={styles.activeSong__playing} aria-hidden="true"><span/><span/><span/></div>}
        </div>
    );
}
