import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchAlbumById, fetchLikedCollectionById } from '../../services/api.service';
import { musicPlayer } from '../../lib/redux/music/musicState';

export const usePlaylistLoader = (id, type) => {
    const dispatch = useDispatch();
    const [attempt, setAttempt] = useState(0);
    const requestKey = `${type}:${id}:${attempt}`;
    const [result, setResult] = useState(null);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            try {
                const response = type === 'default'
                    ? await fetchAlbumById(id)
                    : await fetchLikedCollectionById(id);
                if (!response?._id || !Array.isArray(response.songs)) {
                    throw new Error('Invalid playlist response');
                }
                if (cancelled) return;
                setResult({ key: requestKey, playlist: response, error: null });
                dispatch(musicPlayer.selectPlaylist(response));
            } catch (error) {
                if (cancelled) return;
                console.error('Playlist load failed:', error);
                setResult({ key: requestKey, playlist: null, error });
            }
        };
        load();
        return () => { cancelled = true; };
    }, [id, type, requestKey, dispatch]);

    const current = result?.key === requestKey ? result : null;
    return {
        loading: !current,
        playlist: current?.playlist ?? null,
        error: current?.error ?? null,
        reload: () => setAttempt(value => value + 1)
    };
};
