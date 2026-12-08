import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { musicPlayer } from "../../lib/redux/music/musicState";
import { fetchArtistById } from "../../services/artist.service";
import { fetchPopSongs, fetchReleases } from "../../services/api.service";
import { setView } from "../../lib/redux/pages/viewSlice";

export const useArtistLoader = (id) => {
    const dispatch = useDispatch();
    const [data, setData] = useState({ id: null, artist: null, songs: [], releases: [], error: null, songsError: false, releasesError: false });
    const [loading, setLoading] = useState(true);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!id) return;
        let active = true;

        const load = async () => {
            setLoading(true);
            try {
                const [artistRes, songsRes, releasesRes] = await Promise.allSettled([
                    fetchArtistById(id),
                    fetchPopSongs(id),
                    fetchReleases(id)
                ]);

                if (!active) return;
                if (artistRes.status === 'rejected' || !artistRes.value?._id) {
                    throw new Error('Could not load artist profile');
                }

                const artist = artistRes.value;
                const songs = songsRes.status === 'fulfilled' && Array.isArray(songsRes.value)
                    ? songsRes.value : [];
                const releases = releasesRes.status === 'fulfilled' && Array.isArray(releasesRes.value)
                    ? releasesRes.value : [];

                dispatch(setView({ view: 'currentArtistPage', value: artist }));
                dispatch(musicPlayer.selectPlaylist({ _id: artist._id, title: artist.artist_name, songs }));
                setData({ id, artist, songs, releases, error: null,
                    songsError: songsRes.status === 'rejected', releasesError: releasesRes.status === 'rejected' });
            } catch (error) {
                if (!active) return;
                console.error('Artist load failed', error);
                setData({ id, artist: null, songs: [], releases: [], error: error.message,
                    songsError: false, releasesError: false });
            } finally {
                if (active) setLoading(false);
            }
        };

        load();
        return () => { active = false; };
    }, [id, attempt, dispatch]);

    return {
        ...data,
        loading: loading || data.id !== id,
        reload: () => setAttempt(value => value + 1)
    };
};
