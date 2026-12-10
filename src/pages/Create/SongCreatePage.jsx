import styles from './styles/create.songPage.module.scss';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { createPortal } from 'react-dom';
import { Music2, Upload, ImagePlus, Pencil, X, Plus, Check, Loader2, Disc3, AlertCircle } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import Select from 'react-select';
import useGenres from '../../hooks/global/meta/useGenres';
import { useArtistsRoleActions } from '../../hooks/album/useArtistsRoleActions';
import CoverCropper from '../../utils/custom/coverCropper';
import createSong from '../../services/artist/actions/createSong';

const defaultValues = { title: '', genre: [], type: 'single', explicit: false, date: '', duration: '' };
const roles = ['main vocal', 'back vocal', 'author', 'co-author', 'invited guest', 'writer', 'composer', 'producer'];
const allowedAudio = ['audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/wav'];
const MAX_AUDIO_SIZE = 10 * 1024 * 1024;

const selectStyles = {
    control: (base, state) => ({ ...base, minHeight: 44, background: '#121715', borderColor: state.isFocused ? '#1ed760' : '#39443d', borderRadius: 10, boxShadow: 'none', ':hover': { borderColor: '#1ed760' } }),
    menu: base => ({ ...base, background: '#212b24', borderRadius: 10, overflow: 'hidden', zIndex: 10 }),
    option: (base, state) => ({ ...base, color: '#f4f7f5', background: state.isFocused ? '#314a39' : 'transparent', cursor: 'pointer' }),
    multiValue: base => ({ ...base, background: '#294d36', borderRadius: 5 }),
    multiValueLabel: base => ({ ...base, color: '#d8f7e1' }),
    multiValueRemove: base => ({ ...base, color: '#b8e7c5', ':hover': { background: '#42664d', color: 'white' } }),
    input: base => ({ ...base, color: 'white' }),
    placeholder: base => ({ ...base, color: '#a1aba4' }),
    indicatorSeparator: () => ({ display: 'none' })
};

function ArtworkModal({ onClose, onSave }) {
    const closeRef = useRef(null);
    const dialogRef = useRef(null);
    useEffect(() => {
        const previous = document.activeElement;
        closeRef.current?.focus();
        const handleKey = event => {
            if (event.key === 'Escape') onClose();
            if (event.key === 'Tab') {
                const items = Array.from(dialogRef.current?.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex="0"]') || []).filter(item => item.getClientRects().length);
                if (!items.length) return;
                if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
                else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
            }
        };
        document.addEventListener('keydown', handleKey);
        return () => { document.removeEventListener('keydown', handleKey); if (previous?.isConnected) previous.focus(); };
    }, [onClose]);
    return createPortal(
        <div className={styles['songModal']} onClick={onClose}>
            <section ref={dialogRef} className={styles['songModal__content']} role="dialog" aria-modal="true" aria-label="Song artwork" onClick={event => event.stopPropagation()}>
                <div className={styles['songModal__header']}><div><strong>Song artwork</strong><p>Choose and crop a square image.</p></div><button ref={closeRef} type="button" onClick={onClose} aria-label="Close"><X size={20}/></button></div>
                <CoverCropper onSave={onSave} mode={{ type: 'songCover' }}/>
            </section>
        </div>, document.body
    );
}

export default function SongPageCreate() {
    const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, control, reset, watch } = useForm({ defaultValues });
    const { removeArtist, removeRoleFromArtist, addArtistWithRole, artists, setArtists } = useArtistsRoleActions();
    const { genres, loading: genresLoading, error: genresError } = useGenres();
    const [message, setMessage] = useState({});
    const [audioFile, setAudioFile] = useState(null);
    const [audioUrl, setAudioUrl] = useState('');
    const [cover, setCover] = useState(null);
    const [previewImage, setPreviewImage] = useState('');
    const [cropperOpen, setCropperOpen] = useState(false);
    const [reading, setReading] = useState(false);
    const [artistName, setArtistName] = useState('');
    const [role, setRole] = useState('main vocal');
    const cancelRead = useRef(null);
    const inFlight = useRef(false);
    const cropperOpenRef = useRef(false);
    const values = watch();
    const today = new Date();
    const maxDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    useEffect(() => () => cancelRead.current?.(), []);
    useEffect(() => {
        if (!audioFile) { setAudioUrl(''); return; }
        const url = URL.createObjectURL(audioFile);
        setAudioUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [audioFile]);
    useEffect(() => {
        if (!cover) { setPreviewImage(''); return; }
        const url = URL.createObjectURL(cover);
        setPreviewImage(url);
        return () => URL.revokeObjectURL(url);
    }, [cover]);

    const chooseAudio = file => {
        if (!file || inFlight.current) return;
        if (!allowedAudio.includes(file.type)) { setMessage({ error: 'Choose an MP3, OGG or WAV file supported by the server.' }); return; }
        if (file.size > MAX_AUDIO_SIZE || !file.size) { setMessage({ error: 'Choose a non-empty audio file up to 10 MB.' }); return; }
        cancelRead.current?.();
        setReading(true);
        setMessage({});
        const audio = new Audio();
        const url = URL.createObjectURL(file);
        let finished = false;
        let timer;
        const cleanup = () => {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            audio.onloadedmetadata = null;
            audio.onerror = null;
            audio.removeAttribute('src');
            audio.load();
            URL.revokeObjectURL(url);
            cancelRead.current = null;
        };
        cancelRead.current = cleanup;
        const fail = () => { cleanup(); setReading(false); setMessage({ error: 'Could not read this audio file. Try another file.' }); };
        audio.onloadedmetadata = () => {
            if (!Number.isFinite(audio.duration) || audio.duration <= 0) { fail(); return; }
            const seconds = Math.floor(audio.duration);
            setValue('duration', `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
            setAudioFile(file);
            cleanup();
            setReading(false);
        };
        audio.onerror = fail;
        timer = setTimeout(fail, 12000);
        audio.preload = 'metadata';
        audio.src = url;
    };
    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
        accept: { 'audio/mpeg': ['.mp3'], 'audio/mp3': ['.mp3'], 'audio/ogg': ['.ogg'], 'audio/wav': ['.wav'] },
        multiple: false, maxSize: MAX_AUDIO_SIZE, disabled: isSubmitting || reading, noClick: true, noKeyboard: true,
        onDrop: (files, rejected) => {
            if (rejected.length) { setMessage({ error: 'Choose one supported audio file up to 10 MB.' }); return; }
            chooseAudio(files[0]);
        }
    });
    const clearAudio = () => { cancelRead.current?.(); setReading(false); setAudioFile(null); setValue('duration', ''); };
    const closeCropper = useCallback(() => { cropperOpenRef.current = false; setCropperOpen(false); }, []);
    const handleSave = file => {
        if (!cropperOpenRef.current || !(file instanceof File)) return;
        setCover(file);
        closeCropper();
    };
    const addCredit = () => {
        const name = artistName.trim();
        if (!name) return;
        addArtistWithRole(name, role);
        setArtistName('');
        setMessage({});
    };

    const onSubmit = async data => {
        if (inFlight.current || reading) return;
        if (!audioFile) { setMessage({ error: 'Choose an audio file first.' }); return; }
        if (!cover) { setMessage({ error: 'Upload song artwork first.' }); return; }
        if (!data.genre?.length || genresLoading || genresError) { setMessage({ error: 'Choose at least one genre.' }); return; }
        if (!artists.length) { setMessage({ error: 'Add at least one artist and role.' }); return; }
        if (artistName.trim()) { setMessage({ error: 'Add the pending artist credit or clear the artist name.' }); return; }
        inFlight.current = true;
        setMessage({});
        try {
            const res = await createSong({ ...data, title: data.title.trim(), date: new Date(`${data.date}T00:00:00.000Z`).toISOString(), cover, audio: audioFile, artists });
            if (res?.success === false) throw new Error(res.error || res.message || 'Song creation failed.');
            reset(defaultValues);
            setAudioFile(null);
            setCover(null);
            setArtists([]);
            setArtistName('');
            setRole('main vocal');
            setMessage({ success: res?.message || 'Song has been created successfully.' });
        } catch (error) {
            const detail = error.response?.data?.error || error.response?.data?.message || error.message;
            setMessage({ error: typeof detail === 'string' ? detail : 'Error during song creation. Please try again.' });
        } finally { inFlight.current = false; }
    };
    const fieldError = name => errors[name] && <small className={styles['createSong__error']}>{errors[name].message}</small>;

    return (
        <div className={styles['createSong']}>
            <div className={styles['createSong__container']}>
                <header className={styles['createSong__header']}>
                    <div><span className={styles['createSong__eyebrow']}><Music2 size={16}/> ARTIST STUDIO / NEW TRACK</span><h1>Create a new song.</h1><p>Upload your sound, add the details and share your next release.</p></div>
                    <Disc3 className={styles['createSong__art']} aria-hidden="true"/>
                </header>
                <form onSubmit={handleSubmit(onSubmit, () => setMessage({ error: 'Check the required song information.' }))} noValidate>
                    <fieldset className={styles['createSong__fieldset']} disabled={isSubmitting}>
                        <section className={styles['createSong__card']}>
                            <div className={styles['createSong__sectionTitle']}><span>01 / AUDIO FILE</span><h2>Your sound</h2><p>Choose the audio file for your single.</p></div>
                            <div {...getRootProps({ className: `${styles['createSong__drop']} ${isDragActive ? styles['createSong__drop--active'] : ''}`, tabIndex: -1 })}>
                                <input {...getInputProps()}/>
                                <div className={styles['createSong__fileIcon']}>{reading ? <Loader2 className={styles['createSong__spinner']} size={26}/> : audioFile ? <Music2 size={26}/> : <Upload size={26}/>}</div>
                                <div className={styles['createSong__fileInfo']}><strong>{reading ? 'Reading audio…' : audioFile?.name || 'Drag and drop your audio'}</strong><small>{audioFile ? `${values.duration} · ${(audioFile.size / 1024 / 1024).toFixed(2)} MB` : 'MP3, OGG or WAV · Up to 10 MB'}</small></div>
                                <button type="button" className={styles['createSong__secondary']} disabled={reading} onClick={open}>{audioFile ? 'Replace' : 'Browse files'}</button>
                                {audioFile && <button type="button" className={styles['createSong__iconButton']} onClick={clearAudio} aria-label="Remove audio"><X size={18}/></button>}
                            </div>
                            {audioUrl && <div className={styles['createSong__audioPreview']}><small>Preview your audio</small><audio key={audioUrl} controls preload="metadata" src={audioUrl}/></div>}
                        </section>
                        <section className={styles['createSong__card']}>
                            <div className={styles['createSong__sectionTitle']}><span>02 / RELEASE DETAILS</span><h2>Song information</h2><p>Set the artwork and details listeners will see.</p></div>
                            <div className={styles['createSong__details']}>
                                <div className={styles['createSong__cover']}>
                                    <button type="button" className={styles['createSong__coverFile']} onClick={() => { cropperOpenRef.current = true; setCropperOpen(true); }} aria-label={cover ? 'Change artwork' : 'Upload artwork'}>
                                        {previewImage ? <img src={previewImage} alt="Song artwork preview"/> : <div><ImagePlus size={32}/><strong>Upload artwork</strong><small>Square cover · JPG / PNG</small></div>}
                                        {previewImage && <span><Pencil size={15}/> Change cover</span>}
                                    </button>
                                    {cover && <button type="button" className={styles['createSong__textButton']} onClick={() => setCover(null)}>Remove cover</button>}
                                </div>
                                <div className={styles['createSong__fields']}>
                                    <label className={styles['createSong__item']}><span>Song title <b>*</b></span><input placeholder="Enter song title" {...register('title', { required: 'Song title is required', validate: value => !!value.trim() || 'Enter song title' })}/>{fieldError('title')}</label>
                                    <div className={styles['createSong__item']}><label htmlFor="single-genres">Genres <b>*</b></label>
                                        {genresLoading ? <small>Loading genres…</small> : genresError ? <small className={styles['createSong__error']}>{String(genresError)}</small> : <Controller name="genre" control={control} rules={{ validate: value => value?.length > 0 || 'Choose at least one genre' }} render={({ field }) => <Select inputId="single-genres" isMulti options={genres || []} value={field.value || []} onChange={value => field.onChange((value || []).slice(0, 4))} onBlur={field.onBlur} getOptionLabel={option => option.name} getOptionValue={option => String(option.id)} placeholder="Select up to 4 genres" styles={selectStyles} maxMenuHeight={220} menuPlacement="auto" isDisabled={isSubmitting}/>}/>}
                                        {fieldError('genre')}
                                    </div>
                                    <div className={styles['createSong__twoFields']}>
                                        <label className={styles['createSong__item']}><span>Release type <b>*</b></span><select {...register('type', { required: 'Choose release type' })}><option value="single">Single</option><option value="instrumental">Instrumental</option><option value="cover">Cover</option><option value="remix">Remix</option><option value="radio">Radio edition</option></select>{fieldError('type')}</label>
                                        <label className={styles['createSong__item']}><span>Release date <b>*</b></span><input type="date" max={maxDate} {...register('date', { required: 'Choose release date', validate: value => value <= maxDate || 'Choose today or an earlier date' })}/>{fieldError('date')}</label>
                                    </div>
                                </div>
                            </div>
                            <label className={styles['createSong__explicit']}><AlertCircle size={21}/><div><strong>Explicit lyrics</strong><small>Mark this track if it contains explicit content.</small></div><input type="checkbox" {...register('explicit')}/><span className={styles['createSong__switch']}/></label>
                        </section>
                        <section className={styles['createSong__card']}>
                            <div className={styles['createSong__sectionTitle']}><span>03 / ARTIST CREDITS</span><h2>Who made this track?</h2><p>Add at least one artist. Add the same name again to assign another role.</p></div>
                            <div className={styles['createSong__creditFields']}>
                                <input aria-label="Artist name" placeholder="Artist name" value={artistName} onChange={event => setArtistName(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addCredit(); } }}/>
                                <select aria-label="Artist role" value={role} onChange={event => setRole(event.target.value)}>{roles.map(item => <option key={item} value={item}>{item}</option>)}</select>
                                <button type="button" className={styles['createSong__secondary']} disabled={!artistName.trim()} onClick={addCredit}><Plus size={18}/> Add artist</button>
                            </div>
                            {!artists.length && <p className={styles['createSong__empty']}>No credits added yet.</p>}
                            {artists.map((artist, index) => <div className={styles['createSong__credit']} key={artist.name}>
                                <div><strong>{artist.name}</strong><div className={styles['createSong__roles']}>{artist.roles.map(item => <button type="button" key={item} onClick={() => removeRoleFromArtist(artist.name, item)} aria-label={`Remove ${item} from ${artist.name}`}>{item}<X size={12}/></button>)}</div></div>
                                <button type="button" className={styles['createSong__iconButton']} onClick={() => removeArtist(index, setArtists)} aria-label={`Remove ${artist.name}`}><X size={18}/></button>
                            </div>)}
                        </section>
                        {message.error && <div role="alert" className={styles['createSong__errorMessage']}>{message.error}</div>}
                        {message.success && <div role="status" className={styles['createSong__success']}>{message.success}</div>}
                        <section className={styles['createSong__publish']}>
                            <div><strong>{values.title?.trim() || 'Untitled track'}</strong><small>{audioFile ? 'Audio ready' : 'Audio required'} · {cover ? 'Artwork ready' : 'Artwork required'}</small></div>
                            <button type="submit" className={styles['createSong__primary']} disabled={isSubmitting || reading || genresLoading || !!genresError}>{isSubmitting ? <Loader2 className={styles['createSong__spinner']} size={19}/> : <Check size={19}/>} {isSubmitting ? 'Uploading song…' : 'Create song'}</button>
                        </section>
                        {isSubmitting && <p className={styles['createSong__notice']}>Uploading artwork and audio. Keep this page open until the request completes.</p>}
                    </fieldset>
                </form>
            </div>
            {cropperOpen && <ArtworkModal onClose={closeCropper} onSave={handleSave}/>}
        </div>
    );
}
