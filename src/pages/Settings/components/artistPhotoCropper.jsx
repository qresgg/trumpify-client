import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Cropper from 'react-easy-crop';
import { X, ImagePlus } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import styles from '../styles/artistSettings.module.scss';

export default function ArtistPhotoCropper({ type, onClose, onSave }) {
    const [image, setImage] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [area, setArea] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const closeRef = useRef(null);
    const reduceMotion = useReducedMotion();
    useEffect(() => {
        closeRef.current?.focus();
    }, []);
    useEffect(() => {
        const key = event => { if (event.key === 'Escape' && !busy) onClose(); };
        window.addEventListener('keydown', key);
        return () => window.removeEventListener('keydown', key);
    }, [onClose, busy]);
    useEffect(() => () => { if (image) URL.revokeObjectURL(image); }, [image]);

    const choose = event => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 15 * 1024 * 1024) {
            setError('Choose a JPG, PNG or WebP image under 15 MB.');
            return;
        }
        setError('');
        setCrop({ x: 0, y: 0 }); setZoom(1); setArea(null);
        setImage(URL.createObjectURL(file));
    };
    const save = async () => {
        if (!image || !area || busy) return;
        setBusy(true); setError('');
        try {
            const source = new Image();
            source.src = image;
            await source.decode();
            const canvas = document.createElement('canvas');
            canvas.width = type === 'banner' ? 1280 : 500;
            canvas.height = type === 'banner' ? 720 : 500;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(source, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
            const blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('Unable to crop image')), 'image/png'));
            onSave(new File([blob], `${type}.png`, { type: 'image/png' }));
        } catch (error) {
            setError(error.message || 'Unable to crop image');
        } finally { setBusy(false); }
    };
    return createPortal(
        <div className={styles['artistSettings__overlay']} onClick={() => !busy && onClose()}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby="artist-photo-title"
                className={styles['artistSettings__dialog']} onClick={event => event.stopPropagation()}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <div className={styles['artistSettings__dialogHeader']}>
                    <h2 id="artist-photo-title">Edit {type}</h2>
                    <button type="button" ref={closeRef} onClick={onClose} disabled={busy} aria-label="Close"><X size={20}/></button>
                </div>
                <label className={styles['artistSettings__upload']}><ImagePlus size={20}/> Choose image
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} disabled={busy}/>
                </label>
                {image && <>
                    <div className={styles['artistSettings__crop']}>
                        <Cropper image={image} crop={crop} zoom={zoom} aspect={type === 'banner' ? 16 / 9 : 1}
                            cropShape={type === 'avatar' ? 'round' : 'rect'} onCropChange={setCrop} onZoomChange={setZoom}
                            onCropComplete={(_, pixels) => setArea(pixels)} onMediaError={() => setError('Unable to open this image')}/>
                    </div>
                    <label className={styles['artistSettings__zoom']}>Zoom <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={event => setZoom(Number(event.target.value))}/></label>
                </>}
                {error && <p role="alert" className={styles['artistSettings__error']}>{error}</p>}
                <div className={styles['artistSettings__actions']}>
                    <button type="button" onClick={onClose} disabled={busy}>Cancel</button>
                    <button type="button" onClick={save} disabled={!area || busy}>Apply image</button>
                </div>
            </motion.div>
        </div>, document.body
    );
}
