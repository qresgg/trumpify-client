import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleSongLike } from '../../../lib/redux/other/likes.actions';

export function useLikeSong(songId, initLike) {
    const dispatch = useDispatch();

    const isLiked = useSelector(
        state => state.likes.songs[songId]
            ?? Boolean(initLike)
    );

    const isLoading = useSelector(
        state => Boolean(state.likes.loading[songId])
    );

    const toggleLike = useCallback(() => {
        return dispatch(toggleSongLike(songId, initLike));
    }, [dispatch, songId, initLike]);

    return {
        isLiked,
        isLoading,
        toggleLike
    };
}