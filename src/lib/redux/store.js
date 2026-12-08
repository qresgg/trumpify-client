import { configureStore } from '@reduxjs/toolkit';

import musicSlice from './music/musicState';
import resizingReducer from './other/resizer';
import viewSlice from './pages/viewSlice';
import dataSlice from './data/dataSlice';
import albumsReducer from './data/albumSlice';
import loadedSlice from './data/loadedSlice';
import likesReducer from './other/likesSlice';

export const store = configureStore({
    reducer: {
        music: musicSlice,
        resizingReducer,
        view: viewSlice,
        data: dataSlice,
        albums: albumsReducer,
        loaded: loadedSlice,
        likes: likesReducer
    },
    devTools: true
});