import { createSlice } from '@reduxjs/toolkit';

const likesSlice = createSlice({
    name: 'likes',

    initialState: {
        songs: {},
        loading: {}
    },

    reducers: {
        setSongLike(state, action) {
            const { songId, isLiked } = action.payload;

            state.songs[songId] = isLiked;
        },

        setSongLikeLoading(state, action) {
            const { songId, isLoading } = action.payload;

            state.loading[songId] = isLoading;
        },

        resetLikes(state) {
            state.songs = {};
            state.loading = {};
        }
    }
});

export const {
    setSongLike,
    setSongLikeLoading,
    resetLikes
} = likesSlice.actions;

export default likesSlice.reducer;