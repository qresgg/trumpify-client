import { useSelector } from 'react-redux';
import { useMusicActions } from './useMusicActions';

export const hasAudio = song => Boolean(song?._id &&
    typeof song.song_file === 'string' && song.song_file.trim() && song.song_file !== 'none');

export const makeQueue = (source, songs) => ({
    ...source,
    songs: (Array.isArray(songs) ? songs : []).filter(hasAudio)
});

export function useQueuePlayback(queue) {
    const musicPlayer = useMusicActions();
    const { activeSong, selectedSong } = useSelector(state => state.music.song);
    const { activePlaylist } = useSelector(state => state.music.playlist);
    const isMusicPlaying = useSelector(state => state.music.isMusicPlaying);
    const sameQueue = Boolean(queue?._id && activePlaylist?._id === queue._id);
    const isPlaying = Boolean(sameQueue && activeSong && isMusicPlaying);

    const play = (song = null) => {
        if (song && !hasAudio(song)) return;
        if (sameQueue && activeSong && (!song || song._id === activeSong._id)) {
            musicPlayer.togglePlayback();
            return;
        }
        const index = song ? queue?.songs.findIndex(item => item._id === song._id) : 0;
        if (index == null || index < 0 || !queue?.songs[index]) return;
        musicPlayer.startQueue({ queue, index });
    };

    const select = song => {
        musicPlayer.selectPlaylist(queue);
        musicPlayer.selectSong(song);
    };

    return { play, select, isPlaying, activeSong, selectedSong, isMusicPlaying };
}
