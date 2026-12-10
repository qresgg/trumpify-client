import styles from './styles/create.songAlbum.module.scss';
import { Music2, Upload, Plus, X, Check, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import Select from 'react-select';
import useGenres from '../../hooks/global/meta/useGenres';
import { useArtistsRoleActions } from '../../hooks/album/useArtistsRoleActions';

const roles = ['main vocal', 'back vocal', 'author', 'co-author', 'invited guest', 'writer', 'composer', 'producer'];
const allowedAudio = ['audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/wav'];
const selectStyles = {
    control: (base, state) => ({ ...base, minHeight: 44, background: '#121815', borderColor: state.isFocused ? '#1ed760' : '#39443d', borderRadius: 10, boxShadow: 'none', ':hover': { borderColor: '#1ed760' } }),
    menu: base => ({ ...base, background: '#212b24', borderRadius: 10, overflow: 'hidden', zIndex: 4 }),
    option: (base, state) => ({ ...base, color: 'white', background: state.isFocused ? '#314a39' : 'transparent', cursor: 'pointer' }),
    multiValue: base => ({ ...base, background: '#294d36', borderRadius: 5 }),
    multiValueLabel: base => ({ ...base, color: '#d8f7e1' }),
    multiValueRemove: base => ({ ...base, color: '#b8e7c5', ':hover': { background: '#42664d', color: 'white' } }),
    input: base => ({ ...base, color: 'white' }),
    placeholder: base => ({ ...base, color: '#a1aba4' })
};

export default function CreateSongAlbum({ sendSong, songToEdit, onClose }) {
    const { register, handleSubmit, formState: { errors }, setValue, control, watch } = useForm({
        defaultValues: { title: songToEdit?.title || '', genre: songToEdit?.genre || [], explicit: !!songToEdit?.explicit, duration: songToEdit?.duration || '', audio: songToEdit?.audio || null }
    });
    const { artists, setArtists, addArtistWithRole, removeArtist, removeRoleFromArtist } = useArtistsRoleActions();
    const { genres, loading: genresLoading, error: genresError } = useGenres();
    const [artistName, setArtistName] = useState('');
    const [role, setRole] = useState('main vocal');
    const [message, setMessage] = useState('');
    const [reading, setReading] = useState(false);
    const [audioFile, setAudioFile] = useState(songToEdit?.audio || null);
    const fileRef = useRef(null);
    const cancelRead = useRef(null);
    const duration = watch('duration');

    useEffect(() => {
        setArtists((songToEdit?.artists || []).map(artist => ({ ...artist, roles: artist.roles.flat() })));
        return () => cancelRead.current?.();
    }, [songToEdit, setArtists]);

    const chooseAudio = event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        if (!allowedAudio.includes(file.type)) { setMessage('Choose an MP3, OGG or WAV file supported by the server.'); return; }
        if (file.size > 10 * 1024 * 1024) { setMessage('Audio must be no larger than 10 MB.'); return; }
        cancelRead.current?.();
        setReading(true);
        setMessage('');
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
        const fail = () => { cleanup(); setReading(false); setMessage('Could not read this audio file. Try another file.'); };
        audio.onloadedmetadata = () => {
            if (!Number.isFinite(audio.duration) || audio.duration <= 0) { fail(); return; }
            const seconds = Math.floor(audio.duration);
            setValue('duration', `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2,'0')}`);
            setValue('audio', file);
            setAudioFile(file);
            cleanup();
            setReading(false);
        };
        audio.onerror = fail;
        timer = setTimeout(fail, 12000);
        audio.preload = 'metadata';
        audio.src = url;
    };
    const addCredit = () => {
        const name = artistName.trim();
        if (!name) return;
        addArtistWithRole(name, role);
        setArtistName('');
        setMessage('');
    };
    const onSubmit = data => {
        if (reading) return;
        if (!audioFile) { setMessage('Choose an audio file first.'); return; }
        if (!artists.length) { setMessage('Add at least one artist and role.'); return; }
        sendSong({ ...data, title: data.title.trim(), audio: audioFile, artists });
    };

    return (
        <form className={styles['createSong']} onSubmit={handleSubmit(onSubmit)}>
            <p className={styles['createSong__caption']}>Upload your audio and add the track information. Nothing is uploaded to the server until you create the album.</p>
            <input ref={fileRef} type="file" accept="audio/mpeg,audio/mp3,audio/ogg,audio/wav,.mp3,.ogg,.wav" hidden onChange={chooseAudio}/>
            <button type="button" className={styles['createSong__upload']} disabled={reading} onClick={() => fileRef.current?.click()}>
                {reading ? <Loader2 size={27} className={styles['createSong__spinner']}/> : audioFile ? <Music2 size={27}/> : <Upload size={27}/>}
                <div><strong>{reading ? 'Reading audio…' : audioFile?.name || 'Choose audio file'}</strong><small>{audioFile ? `${duration} · Click to replace` : 'MP3, OGG or WAV · Up to 10 MB'}</small></div>
            </button>
            <label className={styles['createSong__item']}><span>Song title *</span><input placeholder="Enter song title" {...register('title', { required: 'Song title is required', validate: value => !!value.trim() || 'Enter song title' })}/>{errors.title && <small className={styles['createSong__error']}>{errors.title.message}</small>}</label>
            <div className={styles['createSong__item']}>
                <label htmlFor="album-track-genres">Genres *</label>
                {genresLoading ? <small>Loading genres…</small> : genresError ? <small className={styles['createSong__error']}>{String(genresError)}</small> :
                    <Controller name="genre" control={control} rules={{ validate: value => value?.length > 0 || 'Choose at least one genre' }} render={({ field }) => <Select inputId="album-track-genres" isMulti options={genres} value={field.value || []} onChange={value => field.onChange((value || []).slice(0,4))} onBlur={field.onBlur} getOptionLabel={option => option.name} getOptionValue={option => String(option.id)} placeholder="Select up to 4 genres" styles={selectStyles} maxMenuHeight={180} menuPlacement="auto"/>}/>
                }
                {errors.genre && <small className={styles['createSong__error']}>{errors.genre.message}</small>}
            </div>
            <label className={styles['createSong__explicit']}><input type="checkbox" {...register('explicit')}/> <span>Contains explicit lyrics</span></label>
            <section className={styles['createSong__credits']}>
                <h3>Artist credits</h3><p className={styles['createSong__caption']}>Add the artist and their role in this track.</p>
                <div className={styles['createSong__creditFields']}>
                    <input aria-label="Artist name" placeholder="Artist name" value={artistName} onChange={event => setArtistName(event.target.value)} onKeyDown={event => { if(event.key === 'Enter') { event.preventDefault(); addCredit(); } }}/>
                    <select aria-label="Artist role" value={role} onChange={event => setRole(event.target.value)}>{roles.map(item => <option key={item} value={item}>{item}</option>)}</select>
                    <button type="button" onClick={addCredit} disabled={!artistName.trim()}><Plus size={18}/> Add</button>
                </div>
                {artists.map((artist, index) => <div className={styles['createSong__credit']} key={artist.name}>
                    <div><strong>{artist.name}</strong><div className={styles['createSong__roles']}>{artist.roles.map(item => <button type="button" key={item} onClick={() => removeRoleFromArtist(artist.name,item)} title={`Remove ${item}`}>{item}<X size={12}/></button>)}</div></div>
                    <button type="button" className={styles['createSong__remove']} aria-label={`Remove ${artist.name}`} onClick={() => removeArtist(index,setArtists)}><X size={18}/></button>
                </div>)}
            </section>
            {message && <div className={styles['createSong__error']} role="alert">{message}</div>}
            <div className={styles['createSong__actions']}><button type="button" onClick={onClose}>Cancel</button><button type="submit" disabled={reading || genresLoading || !!genresError}><Check size={18}/> {songToEdit ? 'Save track' : 'Add track'}</button></div>
        </form>
    );
}
