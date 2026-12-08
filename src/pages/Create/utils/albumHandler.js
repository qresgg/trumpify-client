import createAlbum from '../../../services/artist/actions/createAlbum';

export const albumHandler = (setMessage, reset, setCover, setSongs, songs) => {
    return async data => {
        setMessage({});
        try {
            if (!(data.cover instanceof File)) throw new Error('Choose an album cover first.');
            if (songs.length < 3) throw new Error('Add at least 3 tracks to your album.');
            if (songs.some(song => !(song.audio instanceof File))) throw new Error('Every track needs an audio file.');
            const response = await createAlbum({
                ...data,
                albumTitle: data.albumTitle.trim(),
                recordLabel: data.recordLabel.trim(),
                date: new Date(`${data.date}T00:00:00Z`).toISOString()
            }, songs);
            reset();
            setSongs([]);
            setCover(null);
            setMessage({ success: response?.message || 'Album created successfully.' });
        } catch (error) {
            const detail = error.response?.data?.error || error.response?.data?.message || error.message;
            setMessage({ error: typeof detail === 'string' ? detail : 'Error during album creation.' });
        }
    };
};
