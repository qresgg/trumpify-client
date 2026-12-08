import styles from './searchBar-snippet.module.scss';
import { searchData } from '../../../services/search.service';
import { RelocateFromSearchBar } from './relocate/relocateFromSearchBar';
import { useModal } from '../../../hooks/global/useModal';
import { useSelector } from 'react-redux';
import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Search, X } from 'lucide-react';

export function SearchBar() {
    const [querry, setQuerry] = useState('');
    const [results, setResults] = useState([]);
    const modal = useModal();
    const reduceMotion = useReducedMotion();
    const { modalStateSearchMenu } = useSelector((state) => state.view.modal);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const requestRef = useRef(null);

    useEffect(() => {
        const term = querry.trim();
        if (!term) return;
        const controller = new AbortController();
        requestRef.current = controller;
        const timer = setTimeout(async () => {
            try {
                const data = await searchData(term, { signal: controller.signal });
                if (!controller.signal.aborted) setResults(Array.isArray(data) ? data : []);
            } catch (error) {
                if (!controller.signal.aborted) setError(error.response?.data?.message || error.message || 'Search failed');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 300);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [querry]);

    const updateSearch = value => {
        if (value === querry) return;
        requestRef.current?.abort();
        setQuerry(value);
        setResults([]);
        setError('');
        setLoading(Boolean(value.trim()));
    };

    const handleChange = e => {
        updateSearch(e.target.value);
        modal.openModal('searchMenu');
    };

    const clearSearch = () => {
        updateSearch('');
        modal.closeModal('searchMenu');
    };

    return (
        <div className={`${styles.bar} ${modalStateSearchMenu ? styles['bar--active'] : ''}`}>
            <div className={styles.bar__container}>
                <Search size={20} className={styles.bar__icon}/>
                <input
                    type="text"
                    aria-label="Search music"
                    placeholder="What do you want to listen to?"
                    onChange={handleChange}
                    value={querry}
                    maxLength={100}
                    onFocus={() => modal.openModal('searchMenu')}
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') modal.closeModal('searchMenu');
                    }}
                />
                {querry && (
                    <button type="button" className={styles.bar__clear} onClick={clearSearch} aria-label="Clear search">
                        <X size={17}/>
                    </button>
                )}
                <AnimatePresence>
                    {modalStateSearchMenu && querry.trim() && (
                        <motion.div
                            className={styles.results}
                            initial={{ opacity: 0, y: reduceMotion ? 0 : -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: reduceMotion ? 0 : -6, pointerEvents: 'none' }}
                            transition={{ duration: reduceMotion ? 0 : 0.18 }}
                        >
                            <div className={styles.results__title}>Search results</div>
                            {loading && <div className={styles.results__title}>Searching...</div>}
                            {!loading && error && <div className={styles.results__title} role="alert">{error}</div>}
                            {!loading && !error && results.length === 0 && <div className={styles.results__title}>No results found</div>}
                            {results.map((result, index) => (
                                <div key={`${result.definition}-${result._id || index}`} onClick={() => modal.closeModal('searchMenu')}>
                                    <RelocateFromSearchBar result={result} index={index}/>
                                </div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}
