import { useSelector } from 'react-redux';
import { useMusicActions } from './useMusicActions';
import { hasAudio, makeQueue } from './useQueuePlayback';

export const usePlaybackControl = (entity, type, index = null, isSingle = false, queue = null) => {
    const musicPlayer = useMusicActions();
    const { isMusicPlaying } = useSelector(state => state.music);
    const { activePlaylist, selectedPlaylist } = useSelector(state => state.music.playlist);
    const { activeSong, selectedSong } = useSelector(state => state.music.song);
    const isPlaylist = type === 'playlist' || type === 'album';
    const sameId = (a, b) => Boolean(a?._id && b?._id && String(a._id) === String(b._id));

    const legacyQueue = !isSingle && Array.isArray(selectedPlaylist?.songs) && selectedPlaylist.songs.some(song => sameId(song, entity))
        ? selectedPlaylist : null;
    const source = isPlaylist ? entity : queue || legacyQueue;
    const sameQueue = sameId(source, activePlaylist);
    const isCurrent = isPlaylist
        ? sameQueue && Boolean(activeSong)
        : sameId(activeSong, entity) && (!queue || sameQueue);
    const isPlaying = Boolean(isCurrent && isMusicPlaying);
    const isSelected = isPlaylist ? sameId(entity, selectedPlaylist) : sameId(entity, selectedSong);

    const togglePlay = () => {
        if (!entity?._id) return;
        if (isCurrent) {
            musicPlayer.togglePlayback();
            return;
        }

        if (source) {
            const playableQueue = makeQueue(source, source.songs);
            const songIndex = isPlaylist ? 0 : sameId(playableQueue.songs[index], entity)
                ? index : playableQueue.songs.findIndex(song => sameId(song, entity));
            if (songIndex < 0 || !playableQueue.songs[songIndex]) return;
            musicPlayer.startQueue({ queue: playableQueue, index: songIndex });
            return;
        }

        if (!hasAudio(entity)) return;
        musicPlayer.startQueue({
            queue: makeQueue({ _id: `song:${entity._id}`, title: entity.title, type: 'single', cover: entity.song_cover }, [entity]),
            index: 0
        });
    };

    const select = () => {
        if (!entity?._id) return;
        if (isPlaylist) {
            musicPlayer.selectPlaylist(entity);
        } else {
            if (source) musicPlayer.selectPlaylist(source);
            else musicPlayer.closeSelectedPlaylist();
            musicPlayer.selectSong(entity);
        }
    };

    return { isPlaying, togglePlay, isSelected, select };
};
