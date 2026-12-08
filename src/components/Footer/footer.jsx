import styles from './footer.module.scss';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { musicPlayer } from '../../lib/redux/music/musicState';
import { useDeviceDetect } from '../../hooks/global/useDeviceDetect';
import { AudioPanelFooter } from './components/audioPanel.footer';
import { NavPanelFooter } from './components/navPanel.footer';
import { useFooterVolume } from './hooks/useFooterAudio';

export function Footer({ audioRef }) {
    const dispatch = useDispatch();
    const { isMusicPlaying } = useSelector(state => state.music);
    const { activeSong } = useSelector(state => state.music.song);
    const deviceType = useDeviceDetect();
    const volumeControl = useFooterVolume(audioRef);
    const songFile = activeSong?.song_file;
    const songId = activeSong?._id;

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.pause();
        if (songFile) {
            audio.src = songFile;
        } else {
            audio.removeAttribute('src');
        }
        audio.load();
    }, [audioRef, songFile, songId]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        if (isMusicPlaying && songFile) {
            audio.play().catch(error => {
                if (error.name !== 'AbortError') console.error('Audio playback failed:', error);
            });
        } else {
            audio.pause();
        }
    }, [audioRef, isMusicPlaying, songFile, songId]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const handleEnded = () => {
            dispatch(activeSong ? musicPlayer.nextSong() : musicPlayer.stop());
        };
        audio.addEventListener('ended', handleEnded);
        return () => audio.removeEventListener('ended', handleEnded);
    }, [audioRef, activeSong, dispatch]);

    return (
        <footer className={styles.footer}>
            {deviceType === 'desktop'
                ? <AudioPanelFooter audioRef={audioRef} volumeControl={volumeControl}/>
                : <NavPanelFooter/>}
        </footer>
    );
}
