import { useEffect, useState } from 'react';
import { getVolume } from '../../../utils/helpful/getGlobalItems';

const readTime = (audio) => ({
    currentTime: Number.isFinite(audio?.currentTime) ? audio.currentTime : 0,
    duration: Number.isFinite(audio?.duration) ? audio.duration : 0
});

export function useFooterProgress(audioRef) {
    const [time, setTime] = useState(() => readTime(audioRef.current));

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const update = () => setTime(readTime(audio));
        const events = ['timeupdate', 'loadedmetadata', 'durationchange', 'emptied', 'seeked'];
        events.forEach(event => audio.addEventListener(event, update));
        update();

        return () => events.forEach(event => audio.removeEventListener(event, update));
    }, [audioRef]);

    const seek = (value) => {
        const audio = audioRef.current;
        if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
        audio.currentTime = Math.max(0, Math.min(audio.duration, Number(value)));
        setTime(readTime(audio));
    };

    const progress = time.duration > 0 ? Math.min(100, time.currentTime / time.duration * 100) : 0;
    return { ...time, progress, seek };
}

export function useFooterVolume(audioRef) {
    const [volume, setVolume] = useState(() => {
        const saved = getVolume();
        const value = saved === null ? 50 : Number(saved);
        return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 50;
    });
    const [muted, setMuted] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        // Preserve the volume curve used by the original useProgressBar.
        const stage = volume < 31 ? 0.4 : volume < 70 ? 0.6 : 0.8;
        audio.volume = volume / 100 * stage;
        const timer = setTimeout(() => {
            try { localStorage.setItem('volume', String(volume)); }
            catch (error) { console.error('Failed to save volume:', error); }
        }, 300);
        return () => clearTimeout(timer);
    }, [audioRef, volume]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        const update = () => setMuted(audio.muted);
        audio.addEventListener('volumechange', update);
        update();
        return () => audio.removeEventListener('volumechange', update);
    }, [audioRef]);

    const changeVolume = (value) => {
        setVolume(Number(value));
        if (audioRef.current) audioRef.current.muted = false;
    };

    const toggleMute = () => {
        if (!audioRef.current) return;
        if (volume === 0 && !audioRef.current.muted) {
            setVolume(50);
        } else {
            audioRef.current.muted = !audioRef.current.muted;
        }
    };

    return { volume, muted, changeVolume, toggleMute };
}

export function formatAudioTime(seconds) {
    const time = Math.max(0, Math.floor(seconds || 0));
    return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;
}
