import styles from './styles/homePage.module.scss';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Disc3, Music2, ArrowRight, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { fetchAlbum, fetchSong } from '../../services/api.service';
import { AlbumShelf, SongList, FeaturedAlbum, CatalogStatus, useHomePlayback } from './components/homeCatalog';

const filters = ['All', 'Albums', 'Songs'];

function useCatalog(fetchFunction) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            setError(false);
            try {
                const response = await fetchFunction();
                if (!Array.isArray(response)) throw new Error('Invalid catalog response');
                if (!cancelled) setItems(response.filter(item => item?._id));
            } catch (error) {
                if (!cancelled) {
                    setItems([]);
                    setError(true);
                    console.error('Catalog load failed:', error);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => { cancelled = true; };
    }, [fetchFunction, attempt]);

    return { items, loading, error, reload: () => setAttempt(value => value + 1) };
}

export default function HomePage() {
    const userName = useSelector(state => state.data.user?.user_name);
    const [filter, setFilter] = useState('All');
    const albums = useCatalog(fetchAlbum);
    const songs = useCatalog(fetchSong);
    const player = useHomePlayback();
    const reducedMotion = useReducedMotion();
    const showAlbums = filter !== 'Songs';
    const showSongs = filter !== 'Albums';
    const featured = !albums.loading && !albums.error ? albums.items[0] : null;

    return (
        <div className={styles['home']}>
            <motion.div className={styles['home__container']}
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                <div className={styles['home__header']}>
                    <div>
                        <div className={styles['home__eyebrow']}><Sparkles size={14}/> DISCOVER MUSIC</div>
                        <h1>{userName ? `Welcome back, ${userName}` : 'Welcome to Trumpify'}</h1>
                        <p>Fresh releases. New sounds. Your next favorite.</p>
                    </div>
                </div>
                <div className={styles['home__filters']} aria-label="Filter music">
                    {filters.map(name => <button type="button" key={name} aria-pressed={filter === name}
                        className={filter === name ? styles['home__filter--active'] : styles['home__filter']}
                        onClick={() => setFilter(name)}>
                        {name === 'Albums' && <Disc3 size={16}/>}{name === 'Songs' && <Music2 size={16}/>}{name}
                    </button>)}
                </div>
                {filter === 'All' && <FeaturedAlbum album={featured} player={player}/>}
                {showAlbums && <section className={styles['catalog']} aria-labelledby="home-albums-title">
                    <div className={styles['catalog__header']}>
                        <div><h2 id="home-albums-title">Latest albums</h2><p>Discover the newest releases</p></div>
                        {filter === 'All' && albums.items.length > 0 && <button type="button" className={styles['catalog__all']} onClick={() => setFilter('Albums')}>See all <ArrowRight size={15}/></button>}
                    </div>
                    <CatalogStatus loading={albums.loading} error={albums.error} empty={!albums.items.length} onRetry={albums.reload} type="albums"/>
                    {!albums.loading && !albums.error && albums.items.length > 0 && <AlbumShelf albums={albums.items} expanded={filter === 'Albums'} player={player}/>}
                </section>}
                {showSongs && <section className={styles['catalog']} aria-labelledby="home-songs-title">
                    <div className={styles['catalog__header']}>
                        <div><h2 id="home-songs-title">Latest songs</h2><p>Recently added to Trumpify</p></div>
                        {filter === 'All' && songs.items.length > 0 && <button type="button" className={styles['catalog__all']} onClick={() => setFilter('Songs')}>See all <ArrowRight size={15}/></button>}
                    </div>
                    <CatalogStatus loading={songs.loading} error={songs.error} empty={!songs.items.length} onRetry={songs.reload} type="songs"/>
                    {!songs.loading && !songs.error && songs.items.length > 0 && <SongList songs={filter === 'All' ? songs.items.slice(0, 8) : songs.items} player={player}/>}
                </section>}
            </motion.div>
        </div>
    );
}
