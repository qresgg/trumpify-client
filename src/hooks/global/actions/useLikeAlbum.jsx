import { useCallback, useState, useRef, useEffect } from 'react';
import { likeAlbum, unLikeAlbum } from '../../../services/user.service';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserLibraryMy } from '../../../services/api.service';
import { setLib } from '../../../lib/redux/data/dataSlice';

export function useLikeAlbum(albumId, initLike) {
    const dispatch = useDispatch();
    const selectedPlaylist = useSelector(state => state.music.playlist.selectedPlaylist);
    const initial = Boolean(initLike ?? (selectedPlaylist?._id === albumId && selectedPlaylist.is_liked));
    const [isLiked, setIsLiked] = useState(initial);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const inFlightRef = useRef(false);

    useEffect(() => { setIsLiked(initial); }, [albumId, initial]);

    const toggleLike = useCallback(async () => {
        if (!albumId || inFlightRef.current) return;
        inFlightRef.current = true;
        setIsLoading(true);
        setError('');
        const prevLiked = isLiked;
        setIsLiked(!prevLiked);
        try {
            if (prevLiked) await unLikeAlbum(albumId);
            else await likeAlbum(albumId);
        } catch (error) {
            setIsLiked(prevLiked);
            setError('Could not update this album. Please try again.');
            console.error('Album like error:', error);
            inFlightRef.current = false;
            setIsLoading(false);
            return;
        }
        // A failed library refresh must not undo a successful server mutation.
        try {
            const library = await fetchUserLibraryMy();
            dispatch(setLib(library));
        } catch (error) {
            console.error('Library refresh failed:', error);
            setError('Album saved, but the library could not be refreshed.');
        } finally {
            inFlightRef.current = false;
            setIsLoading(false);
        }
    }, [albumId, isLiked, dispatch]);

    return { isLiked, isLoading, toggleLike, error };
}
