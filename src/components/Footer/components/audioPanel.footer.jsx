import styles from '../footer.module.scss';
import { ActiveSong } from './activeSong';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Repeat, Volume2, Volume1, VolumeX, Maximize2 } from 'lucide-react';
import { useMusicActions } from '../../../hooks/global/useMusicActions';
import { useFooterProgress, formatAudioTime } from '../hooks/useFooterAudio';

export function AudioPanelFooter({ audioRef, volumeControl }) {
    const { activeSong, selectedSong } = useSelector(state => state.music.song);
    const { activePlaylist } = useSelector(state => state.music.playlist);
    const { isMusicPlaying, currentIndex } = useSelector(state => state.music);
    const musicPlayer = useMusicActions();
    const { currentTime, duration, progress, seek } = useFooterProgress(audioRef);
    const { volume, muted, changeVolume, toggleMute } = volumeControl;
    const [loop, setLoop] = useState(false);
    const canPlay = Boolean(activeSong || selectedSong);
    const hasPrevious = Boolean(activeSong && activePlaylist?.songs?.length && currentIndex > 0);
    const hasNext = Boolean(activeSong && activePlaylist?.songs?.length && currentIndex < activePlaylist.songs.length - 1);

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
        if (audioRef.current) {
            audioRef.current.loop = !audioRef.current.loop;
            setLoop(audioRef.current.loop);
        }
    };

    const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 40 ? Volume1 : Volume2;

    return (
        <>
            <div className={styles.activeSong}><ActiveSong/></div>
            <div className={styles.songController}>
                <div className={styles.songController__buttons}>
                    <button type="button" className={styles.iconButton} disabled={!hasPrevious}
                        onClick={() => musicPlayer.prevSong()} title="Previous song" aria-label="Previous song">
                        <SkipBack size={19} fill="currentColor"/>
                    </button>
                    <button type="button" className={styles.songController__play} disabled={!canPlay}
                        onClick={() => musicPlayer.togglePlayback()} title={isMusicPlaying ? 'Pause' : 'Play'} aria-label={isMusicPlaying ? 'Pause' : 'Play'}>
                        {isMusicPlaying ? <Pause size={20} fill="currentColor"/> : <Play size={20} fill="currentColor"/>}
                    </button>
                    <button type="button" className={styles.iconButton} disabled={!hasNext}
                        onClick={() => musicPlayer.nextSong()} title="Next song" aria-label="Next song">
                        <SkipForward size={19} fill="currentColor"/>
                    </button>
                    <button type="button" className={`${styles.iconButton} ${loop ? styles['iconButton--active'] : ''}`}
                        onClick={toggleLoop} aria-pressed={loop} title="Repeat song" aria-label="Repeat song">
                        <Repeat size={18}/>
                    </button>
                </div>
                <div className={styles.songController__bar}>
                    <span>{formatAudioTime(currentTime)}</span>
                    <input type="range" min="0" max={duration || 1} step="0.1" value={Math.min(currentTime, duration)}
                        disabled={!activeSong || !duration} onChange={event => seek(event.target.value)}
                        className={styles.range} style={{ '--progress': `${progress}%` }} aria-label="Playback position"/>
                    <span>{formatAudioTime(duration)}</span>
                </div>
            </div>
            <div className={styles.audioMixer}>
                <button type="button" className={styles.iconButton} onClick={toggleMute}
                    title={muted ? 'Unmute' : 'Mute'} aria-label={muted ? 'Unmute' : 'Mute'}>
                    <VolumeIcon size={20}/>
                </button>
                <input type="range" min="0" max="100" value={volume}
                    onChange={event => changeVolume(event.target.value)} className={styles.range}
                    style={{ '--progress': `${muted ? 0 : volume}%` }} aria-label="Volume"/>
                <button type="button" className={styles.iconButton} disabled={!activeSong}
                    onClick={() => musicPlayer.selectSong(activeSong)} title="Now playing" aria-label="Open now playing">
                    <Maximize2 size={17}/>
                </button>
            </div>
        </>
    );
}
