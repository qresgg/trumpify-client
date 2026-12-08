import { likeSong, unLikeSong } from '../../../services/user.service';
import { setLikedSongsCount } from '../data/dataSlice';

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

        const response = prevLiked
            ? await unLikeSong(songId)
            : await likeSong(songId);

        dispatch(setLikedSongsCount(response.likedSongs));
    };