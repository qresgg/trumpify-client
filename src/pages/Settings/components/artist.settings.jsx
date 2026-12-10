import styles from '../styles/artistSettings.module.scss';
import { useEffect, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { Link } from 'react-router-dom';
import { Camera, ImagePlus, Mic2, Globe, EyeOff, Save, CheckCircle2, AlertCircle, Loader2, ExternalLink } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import Select, { components } from 'react-select';
import useRegions from '../../../hooks/global/meta/useRegions';
import { isValidArtistName, isValidBio } from '../../../lib/regexp';
import { setData } from '../../../lib/redux/data/dataSlice';
import { fetchArtistSettings, saveArtistSettings, uploadArtistPhoto } from '../util/artistSettings.service';
import ArtistPhotoCropper from '../util/artistPhotoCropper';

const formValues = artist => ({
    artistName: artist?.artist_name || '',
    bio: artist?.artist_bio || '',
    region: artist?.artist_region?.region || null,
    privacyRegion: artist?.artist_region?.privacy !== 'public'
});
const hasImage = url => Boolean(url && url !== 'none');
const countryLabel = ({ data }) => <span className={styles['artistSettings__country']}>
    {data.code && <img alt="" src={`https://flagcdn.com/32x24/${data.code.toLowerCase()}.png`}/>}{data.country || data.code}
</span>;
const countryComponents = {
    Option: props => <components.Option {...props}>{countryLabel(props)}</components.Option>,
    SingleValue: props => <components.SingleValue {...props}>{countryLabel(props)}</components.SingleValue>
};
const selectStyles = {
    control: (base, state) => ({ ...base, background: '#151917', minHeight: 48, borderRadius: 10, borderColor: state.isFocused ? '#1ed760' : '#343b36', boxShadow: 'none', ':hover': { borderColor: '#6c7870' } }),
    singleValue: base => ({ ...base, color: '#fff' }),
    input: base => ({ ...base, color: '#fff' }),
    placeholder: base => ({ ...base, color: '#a3aaa5' }),
    indicatorSeparator: () => ({ display: 'none' }),
    menu: base => ({ ...base, background: '#202722', border: '1px solid #3a443e', borderRadius: 10, overflow: 'hidden' }),
    menuPortal: base => ({ ...base, zIndex: 1000 }),
    option: (base, state) => ({ ...base, color: '#fff', background: state.isSelected ? '#285e3b' : state.isFocused ? '#303c33' : 'transparent', cursor: 'pointer' }),
    noOptionsMessage: base => ({ ...base, color: '#a3aaa5' })
};

function usePhotoPreview(file) {
    const [url, setUrl] = useState(null);
    useEffect(() => {
        if (!file) { setUrl(null); return; }
        const next = URL.createObjectURL(file);
        setUrl(next);
        return () => URL.revokeObjectURL(next);
    }, [file]);
    return url;
}

function ArtistSettingsForm({ userId }) {
    const dispatch = useDispatch();
    const store = useStore();
    const reduceMotion = useReducedMotion();
    const { regions, loading: regionsLoading, error: regionsError } = useRegions();
    const [artist, setArtist] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [notFound, setNotFound] = useState(false);
    const [reload, setReload] = useState(0);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [files, setFiles] = useState({ avatar: null, banner: null });
    const [cropper, setCropper] = useState(null);
    const [saving, setSaving] = useState(false);
    const savingRef = useRef(false);
    const mounted = useRef(false);
    const { register, control, handleSubmit, reset, watch, formState: { errors, isDirty } } = useForm({ defaultValues: formValues(null) });
    const avatarPreview = usePhotoPreview(files.avatar);
    const bannerPreview = usePhotoPreview(files.banner);
    const name = watch('artistName');
    const bio = watch('bio') || '';
    const changed = isDirty || Boolean(files.avatar || files.banner);

    useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    useEffect(() => {
        let active = true;
        setArtist(null); setLoadError(''); setNotFound(false);
        fetchArtistSettings().then(data => {
            if (!active) return;
            if (!data?._id) throw new Error('Invalid artist profile response');
            const current = store.getState().data;
            if (String(current.user?._id) !== String(userId)) return;
            dispatch(setData({ user: current.user, lib: current.lib, artist: data }));
            setArtist(data); reset(formValues(data));
        }).catch(error => { if (active) {
            if (error.status === 404 && error.message === 'Artist profile not found') setNotFound(true);
            else setLoadError(error.message);
        } });
        return () => { active = false; };
    }, [userId, reload, reset, store, dispatch]);
    const artistId = artist?._id;

    const updateLocal = data => {
        const current = store.getState().data;
        // Do not overwrite the library or an account that has changed while saving.
        if (String(current.user?._id) === String(userId) && String(current.artist?._id) === String(artistId)) {
            dispatch(setData({ user: current.user, lib: current.lib, artist: { ...current.artist, ...data } }));
        }
        if (mounted.current) setArtist(data);
    };
    const onSubmit = async data => {
        if (savingRef.current || !changed || !artist) return;
        savingRef.current = true; setSaving(true); setMessage({ type: '', text: '' });
        let updated = artist;
        let savedParts = [];
        const sameAccount = () => String(store.getState().data.user?._id) === String(userId) && String(store.getState().data.artist?._id) === String(artistId);
        try {
            if (isDirty) {
                if (!sameAccount()) throw new Error('Account changed. Sign in again.');
                updated = await saveArtistSettings({ artistName: data.artistName.trim(), bio: data.bio.trim(), regionCode: data.region?.code || null, privacyRegion: data.privacyRegion });
                savedParts.push('profile details'); updateLocal(updated);
                if (mounted.current) reset(formValues(updated));
            }
            for (const type of ['avatar', 'banner']) {
                if (!files[type]) continue;
                if (!sameAccount()) throw new Error('Account changed. Sign in again.');
                const url = await uploadArtistPhoto(type, files[type]);
                updated = { ...updated, [`artist_${type}`]: url };
                savedParts.push(type); updateLocal(updated);
                if (mounted.current) setFiles(prev => ({ ...prev, [type]: null }));
            }
            if (mounted.current) setMessage({ type: 'success', text: 'Your artist profile has been updated.' });
        } catch (error) {
            if (mounted.current) setMessage({ type: 'error', text: `${savedParts.length ? `Saved ${savedParts.join(', ')}. ` : ''}${error.message}` });
        } finally {
            savingRef.current = false;
            if (mounted.current) setSaving(false);
        }
    };
    const discard = () => {
        reset(formValues(artist)); setFiles({ avatar: null, banner: null }); setMessage({ type: '', text: '' });
    };
    if (notFound) return <div className={styles['artistSettings__empty']}><Mic2 size={32}/><h2>No artist profile</h2><p>Create an artist profile to manage your music identity.</p><Link to="/create/artist">Become an artist</Link></div>;
    if (!artist) return <div className={styles['artistSettings__empty']}>
        {loadError ? <><AlertCircle/><p>{loadError}</p><button type="button" onClick={() => setReload(value => value + 1)}>Try again</button></> : <><Loader2 className={styles['artistSettings__spinner']}/> Loading artist settings...</>}
    </div>;

    const avatar = avatarPreview || artist.artist_avatar;
    const banner = bannerPreview || artist.artist_banner;
    return (
        <motion.div className={styles['artistSettings']} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className={styles['artistSettings__header']}>
                <div><span className={styles['artistSettings__eyebrow']}><Mic2 size={15}/> ARTIST STUDIO</span><h1>Artist settings</h1><p>Make your profile feel like your music.</p></div>
                <Link className={styles['artistSettings__link']} to={`/page/artist/${artistId}`}>View profile <ExternalLink size={15}/></Link>
            </div>
            <form onSubmit={handleSubmit(onSubmit)}>
                <fieldset disabled={saving} className={styles['artistSettings__fieldset']}>
                    <section className={styles['artistSettings__card']}>
                        <div className={styles['artistSettings__sectionTitle']}><h2>Profile appearance</h2><p>Choose how listeners see your artist page.</p></div>
                        <div className={styles['artistSettings__preview']}>
                            <button type="button" className={styles['artistSettings__banner']} onClick={() => setCropper('banner')} style={hasImage(banner) ? { backgroundImage: `linear-gradient(0deg, #0006, transparent), url(${JSON.stringify(banner)})` } : undefined}>
                                <span><ImagePlus size={17}/> Change banner</span>
                            </button>
                            <div className={styles['artistSettings__identity']}>
                                <button type="button" className={styles['artistSettings__avatar']} onClick={() => setCropper('avatar')} aria-label="Change artist avatar">
                                    {hasImage(avatar) ? <img src={avatar} alt="Artist avatar"/> : <Mic2 size={36}/>}
                                    <span><Camera size={17}/></span>
                                </button>
                                <div><strong>{name || 'Artist name'}</strong><p>Artist profile</p></div>
                            </div>
                        </div>
                        <div className={styles['artistSettings__photoActions']}>
                            <button type="button" onClick={() => setCropper('avatar')}>Change avatar</button>
                            {files.avatar && <button type="button" onClick={() => setFiles(prev => ({ ...prev, avatar: null }))}>Undo avatar</button>}
                            {files.banner && <button type="button" onClick={() => setFiles(prev => ({ ...prev, banner: null }))}>Undo banner</button>}
                            <span>Square avatar · 16:9 banner</span>
                        </div>
                    </section>
                    <section className={styles['artistSettings__card']}>
                        <div className={styles['artistSettings__sectionTitle']}><h2>Artist information</h2><p>Introduce yourself to your audience.</p></div>
                        <label className={styles['artistSettings__item']}>Artist name
                            <input maxLength={30} placeholder="Your artist name" {...register('artistName', { validate: value => isValidArtistName(value.trim()) || 'Use 2–30 allowed characters.' })}/>
                            {errors.artistName && <small role="alert">{errors.artistName.message}</small>}
                        </label>
                        <label className={styles['artistSettings__item']}>Biography
                            <textarea rows={5} maxLength={1000} placeholder="Tell listeners about your music..." {...register('bio', { validate: value => !value.trim() || isValidBio(value.trim()) || 'Use letters, numbers, spaces and supported punctuation.' })}/>
                            <span className={styles['artistSettings__counter']}>{bio.length}/1000</span>
                            {errors.bio && <small role="alert">{errors.bio.message}</small>}
                        </label>
                    </section>
                    <section className={styles['artistSettings__card']}>
                        <div className={styles['artistSettings__sectionTitle']}><h2>Location & privacy</h2><p>Choose your region and its visibility.</p></div>
                        <div className={styles['artistSettings__item']}><label htmlFor="artist-region"><Globe size={15}/> Region</label>
                            <Controller name="region" control={control} render={({ field }) => <Select inputId="artist-region" value={field.value} onChange={field.onChange} onBlur={field.onBlur}
                                options={Array.isArray(regions) ? regions : []} getOptionLabel={item => item.country || item.code} getOptionValue={item => item.code} components={countryComponents} styles={selectStyles}
                                menuPlacement="top" menuPosition="fixed" menuPortalTarget={document.body} maxMenuHeight={240} isLoading={regionsLoading} isDisabled={saving || regionsLoading || Boolean(regionsError)} placeholder="Select your region"/>}/>
                            {regionsError && <small role="alert">{regionsError}. Your current region will be kept.</small>}
                        </div>
                        <label className={styles['artistSettings__privacy']}><EyeOff size={22}/><span><strong>Hide region</strong><small>Keep your location private on your artist profile.</small></span>
                            <span className={styles['artistSettings__switch']}><input type="checkbox" {...register('privacyRegion')}/><span/></span>
                        </label>
                    </section>
                </fieldset>
                {message.text && <div role={message.type === 'error' ? 'alert' : 'status'} className={styles[`artistSettings__${message.type}`]}>{message.type === 'error' ? <AlertCircle size={19}/> : <CheckCircle2 size={19}/>} {message.text}</div>}
                <div className={styles['artistSettings__saveBar']}><span>{changed ? 'You have unsaved changes' : 'All changes saved'}</span><div className={styles['artistSettings__actions']}>
                    <button type="button" disabled={!changed || saving} onClick={discard}>Discard</button>
                    <button type="submit" disabled={!changed || saving}>{saving ? <Loader2 size={17} className={styles['artistSettings__spinner']}/> : <Save size={17}/>} {saving ? 'Saving...' : 'Save changes'}</button>
                </div></div>
            </form>
            {cropper && <ArtistPhotoCropper key={cropper} type={cropper} onClose={() => setCropper(null)} onSave={file => { setFiles(prev => ({ ...prev, [cropper]: file })); setCropper(null); }}/>}
        </motion.div>
    );
}

export default function ArtistSettings() {
    const userId = useSelector(state => state.data.user?._id);
    if (!userId) return <div className={styles['artistSettings__empty']}><Mic2 size={32}/><p>Sign in to manage your artist profile.</p></div>;
    return <ArtistSettingsForm key={userId} userId={userId}/>;
}
