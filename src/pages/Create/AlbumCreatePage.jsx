import styles from './styles/create.albumPage.module.scss';
import CreateSongAlbum from './CreateSongAlbum';
import CoverCropper from '../../utils/custom/coverCropper';
import { Disc3, ImagePlus, Music2, Plus, Pencil, Trash2, ChevronUp, ChevronDown, Lock, X, Check, Loader2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { useState, useRef, useEffect } from 'react';
import { albumHandler } from './utils/album.handler';

const defaultValues = {
    albumTitle: '', recordLabel: '', language: '', genre: '', type: 'Album',
    privacy: false, date: '', cover: null
};
const languages = [['UA','Ukrainian'],['ENG(US)','English (United States)'],['ENG(UK)','English (United Kingdom)'],['DEU','German'],['POL','Polish'],['NOR','Norwegian'],['ESP','Spanish']];
const genres = [['mixed','Mixed'],['pop','Pop'],['rock','Rock'],['hip-hop','Hip-Hop'],['electronic','Electronic'],['jazz','Jazz'],['r&b','R&B'],['country','Country'],['metal','Metal']];

function AlbumModal({ title, onClose, children }) {
    const closeRef = useRef(null);
    useEffect(() => {
        const previous = document.activeElement;
        closeRef.current?.focus();
        const handleKey = event => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('keydown', handleKey);
            if (previous?.isConnected) previous.focus();
        };
    }, [onClose]);
    return createPortal(
        <div className={styles['albumModal']} onClick={onClose}>
            <section className={styles['albumModal__content']} role="dialog" aria-modal="true" aria-label={title} onClick={event => event.stopPropagation()}>
                <div className={styles['albumModal__header']}>
                    <strong>{title}</strong>
                    <button type="button" ref={closeRef} aria-label="Close" onClick={onClose}><X size={20}/></button>
                </div>
                {children}
            </section>
        </div>, document.body
    );
}

export default function AlbumCreatePage() {
    const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, reset, watch } = useForm({ defaultValues });
    const [message, setMessage] = useState({});
    const [cover, setCover] = useState(null);
    const [previewImage, setPreviewImage] = useState('');
    const [songs, setSongs] = useState([]);
    const [modal, setModal] = useState(null);
    const [editingSongIndex, setEditingSongIndex] = useState(null);
    const inFlight = useRef(false);
    const values = watch();
    const today = new Date();
    const maxDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;

    useEffect(() => {
        if (!cover) { setPreviewImage(''); return; }
        const url = URL.createObjectURL(cover);
        setPreviewImage(url);
        return () => URL.revokeObjectURL(url);
    }, [cover]);

    const closeModal = useRef(() => setModal(null)).current;
    const handleSave = file => {
        if (!(file instanceof File)) return;
        setCover(file);
        setValue('cover', file, { shouldDirty: true });
        setMessage({});
        closeModal();
    };

    const addSong = newSong => {
        if (!(newSong?.audio instanceof File)) return;
        setSongs(prev => editingSongIndex === null
            ? [...prev, newSong]
            : prev.map((song, index) => index === editingSongIndex ? newSong : song));
        setEditingSongIndex(null);
        closeModal();
    };
    const openSong = (index = null) => {
        setEditingSongIndex(index);
        setModal('song');
    };
    const moveSong = (index, direction) => {
        setSongs(prev => {
            const next = [...prev];
            const target = index + direction;
            if (target < 0 || target >= next.length) return prev;
            [next[index], next[target]] = [next[target], next[index]];
            return next;
        });
    };
    const removeSong = index => setSongs(prev => prev.filter((_, i) => i !== index));
    const onSubmit = async data => {
        if (inFlight.current) return;
        inFlight.current = true;
        try {
            await albumHandler(setMessage, reset, setCover, setSongs, songs)({ ...data, cover });
        } finally { inFlight.current = false; }
    };
    const fieldError = name => errors[name] && <span className={styles['createAlbum__error']}>{errors[name].message}</span>;
    const selectField = (name, label, options) => (
        <label className={styles['createAlbum__item']}>
            <span>{label} <b>*</b></span>
            <select {...register(name, { required: `Choose ${label.toLowerCase()}` })}>
                <option value="">Select {label.toLowerCase()}</option>
                {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
            {fieldError(name)}
        </label>
    );
    const totalSeconds = songs.reduce((total, song) => {
        const parts = String(song.duration || '').split(':').map(Number);
        return total + (parts.length === 2 && parts.every(Number.isFinite) ? parts[0] * 60 + parts[1] : 0);
    }, 0);

    return (
        <div className={styles['createAlbum']}>
            <div className={styles['createAlbum__container']}>
                <header className={styles['createAlbum__header']}>
                    <div><span className={styles['createAlbum__eyebrow']}><Disc3 size={16}/> ARTIST STUDIO / NEW RELEASE</span>
                        <h1>Create an album.</h1><p>Bring your tracks together and share your next release.</p></div>
                    <Disc3 className={styles['createAlbum__art']} aria-hidden="true"/>
                </header>
                <form onSubmit={handleSubmit(onSubmit, () => setMessage({ error: 'Check the required release information.' }))}>
                    <fieldset disabled={isSubmitting} className={styles['createAlbum__fieldset']}>
                        <section className={styles['createAlbum__card']}>
                            <div className={styles['createAlbum__sectionTitle']}><span>01 / RELEASE DETAILS</span><h2>Album information</h2><p>Set the artwork and metadata for your release.</p></div>
                            <div className={styles['createAlbum__details']}>
                                <div className={styles['createAlbum__cover']}>
                                    <button type="button" className={styles['createAlbum__coverFile']} onClick={() => setModal('cover')} aria-label={cover ? 'Change album cover' : 'Choose album cover'}>
                                        {previewImage ? <img src={previewImage} alt="Album cover preview"/> : <div><ImagePlus size={32}/><strong>Upload artwork</strong><small>Square cover · JPG / PNG</small></div>}
                                        {previewImage && <span><Pencil size={15}/> Change cover</span>}
                                    </button>
                                    {cover && <button type="button" className={styles['createAlbum__textButton']} onClick={() => { setCover(null); setValue('cover', null, { shouldDirty: true }); }}>Remove cover</button>}
                                </div>
                                <div className={styles['createAlbum__fields']}>
                                    <label className={styles['createAlbum__item']}><span>Album title <b>*</b></span><input placeholder="Enter album title" {...register('albumTitle', { required: 'Album title is required', validate: value => !!value.trim() || 'Enter album title' })}/>{fieldError('albumTitle')}</label>
                                    <label className={styles['createAlbum__item']}><span>Record label <b>*</b></span><input placeholder="Enter record label" {...register('recordLabel', { required: 'Record label is required', validate: value => !!value.trim() || 'Enter record label' })}/>{fieldError('recordLabel')}</label>
                                    {selectField('language', 'Language', languages)}
                                    {selectField('genre', 'Genre', genres)}
                                    {selectField('type', 'Release type', [['Album','Album'], ['Short-Album','Short album']])}
                                    <label className={styles['createAlbum__item']}><span>Release date <b>*</b></span><input type="date" max={maxDate} {...register('date', { required: 'Choose release date', validate: value => value <= maxDate || 'Choose today or an earlier date' })}/>{fieldError('date')}</label>
                                </div>
                            </div>
                            <label className={styles['createAlbum__privacy']}>
                                <Lock size={22}/><div><strong>Private release</strong><small>Keep this album private.</small></div><input type="checkbox" {...register('privacy')}/><span className={styles['createAlbum__switch']}/>
                            </label>
                        </section>
                        <section className={styles['createAlbum__card']}>
                            <div className={styles['createAlbum__trackHeader']}>
                                <div className={styles['createAlbum__sectionTitle']}><span>02 / TRACKLIST</span><h2>Your tracks</h2><p>{songs.length} {songs.length === 1 ? 'track' : 'tracks'} · {Math.floor(totalSeconds / 60)}:{String(totalSeconds % 60).padStart(2,'0')} total · At least 3 tracks</p></div>
                                <button type="button" className={styles['createAlbum__secondary']} onClick={() => openSong()}><Plus size={18}/> Add track</button>
                            </div>
                            {!songs.length && <div className={styles['createAlbum__empty']}><Music2 size={30}/><strong>Your tracklist is empty</strong><p>Add audio files and fill in their details.</p><button type="button" className={styles['createAlbum__secondary']} onClick={() => openSong()}><Plus size={18}/> Add your first track</button></div>}
                            {songs.map((song, index) => (
                                <div key={index} className={styles['createAlbum__track']}>
                                    <span className={styles['createAlbum__number']}>{String(index + 1).padStart(2,'0')}</span>
                                    <div className={styles['createAlbum__trackInfo']}><strong>{song.title}</strong><small>{(song.genre || []).map(item => item.name).join(', ') || 'Track'}{song.explicit ? ' · Explicit' : ''}</small></div>
                                    <small className={styles['createAlbum__duration']}>{song.duration}</small>
                                    <div className={styles['createAlbum__trackActions']}>
                                        <button type="button" disabled={index === 0} onClick={() => moveSong(index,-1)} aria-label="Move track up" title="Move up"><ChevronUp size={17}/></button>
                                        <button type="button" disabled={index === songs.length - 1} onClick={() => moveSong(index,1)} aria-label="Move track down" title="Move down"><ChevronDown size={17}/></button>
                                        <button type="button" onClick={() => openSong(index)} aria-label="Edit track" title="Edit"><Pencil size={16}/></button>
                                        <button type="button" onClick={() => removeSong(index)} aria-label="Remove track" title="Remove"><Trash2 size={16}/></button>
                                    </div>
                                </div>
                            ))}
                        </section>
                        <section className={styles['createAlbum__publish']}>
                            <div><strong>{values.albumTitle?.trim() || 'Untitled release'}</strong><small>{cover ? 'Artwork ready' : 'Artwork required'} · {songs.length}/3 minimum tracks</small></div>
                            <button type="submit" className={styles['createAlbum__primary']} disabled={isSubmitting}>{isSubmitting ? <Loader2 className={styles['createAlbum__spinner']} size={19}/> : <Check size={19}/>} {isSubmitting ? 'Uploading album…' : 'Create album'}</button>
                        </section>
                        {message.error && <div role="alert" className={styles['createAlbum__error']}>{message.error}</div>}
                        {message.success && <div role="status" className={styles['createAlbum__success']}>{message.success}</div>}
                        {isSubmitting && <p className={styles['createAlbum__notice']}>Uploading artwork and audio. Keep this page open until the request completes.</p>}
                    </fieldset>
                </form>
            </div>
            {modal === 'song' && <AlbumModal title={editingSongIndex === null ? 'Add a track' : 'Edit track'} onClose={closeModal}><CreateSongAlbum key={editingSongIndex ?? 'new'} songToEdit={songs[editingSongIndex]} sendSong={addSong} onClose={closeModal}/></AlbumModal>}
            {modal === 'cover' && <AlbumModal title="Album artwork" onClose={closeModal}><CoverCropper onSave={handleSave} mode={{ type: 'albumCover' }} /></AlbumModal>}
        </div>
    );
}
