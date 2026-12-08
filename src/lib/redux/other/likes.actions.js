import { likeSong, unLikeSong } from '../../../services/user.service';

import {
    setSongLike,
    setSongLikeLoading
} from './likesSlice';

export const toggleSongLike = (songId, initLike) =>
    async (dispatch, getState) => {

        if (!songId) return;

        const state = getState().likes;

        if (state.loading[songId]) return;

        const prevLiked =
            state.songs[songId] ?? Boolean(initLike);

        dispatch(setSongLikeLoading({
            songId,
            isLoading: true
        }));

        dispatch(setSongLike({
            songId,
            isLiked: !prevLiked
        }));

        try {
            if (prevLiked) {
                await unLikeSong(songId);
            } else {
                await likeSong(songId);
            }
        } catch (error) {
            dispatch(setSongLike({
                songId,
                isLiked: prevLiked
            }));

            console.error('Like error:', error);
        } finally {
            dispatch(setSongLikeLoading({
                songId,
                isLoading: false
            }));
        }
    };