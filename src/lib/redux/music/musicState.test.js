import reducer, { musicPlayer } from './musicState';

describe('Music player', () => {

    test('Select song', () => {
        const song = {
            _id: '123',
            title: 'Starboy'
        };

        const state = reducer(
            undefined,
            musicPlayer.selectSong(song)
        );

        expect(state.song.selectedSong).toEqual(song);
    });

    test('Play song', () => {
        const song = {
            _id: '123',
            title: 'Starboy'
        };

        const state = reducer(
            undefined,
            musicPlayer.setActiveSong({
                song,
                index: 0
            })
        );

        expect(state.isMusicPlaying).toBe(true);
        expect(state.song.activeSong).toEqual(song);
    });

    test('Stop playback', () => {
        const state = reducer(
            undefined,
            musicPlayer.stop()
        );

        expect(state.isMusicPlaying).toBe(false);
        expect(state.song.activeSong).toBeNull();
    });

    test('Close selected song', () => {
        const state = reducer(
            undefined,
            musicPlayer.closeSelectedSong()
        );

        expect(state.song.selectedSong).toBeNull();
    });

});