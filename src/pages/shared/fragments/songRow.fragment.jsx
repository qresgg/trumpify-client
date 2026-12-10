import {useLikeSong} from "../../../hooks/global/actions/useLikeSong";
import styles from "../../Dynamic/styles/playlistPage.module.scss";
import {Heart, Pause, Play} from "lucide-react";
import Cover from "./cover.fragment";
import { getArtist } from "../lib/getInfo.lib";
import { canPlay } from "../validation/canPlay";

export default function SongRow({ song, index, playing, selected, showCover, initialLike, onPlay, onSelect, fallbackArtist }) {
    const { isLiked, isLoading, toggleLike } = useLikeSong(song._id, initialLike);
    return <article className={`${styles['track']} ${playing ? styles['track--playing'] : ''} ${selected ? styles['track--selected'] : ''}`}>
        <button type="button" className={styles['track__play']} disabled={!canPlay(song)} onClick={onPlay}
                aria-label={`${playing ? 'Pause' : 'Play'} ${song.title || 'song'}`}>
            <span>{index + 1}</span>
            {playing ? <Pause size={17} fill="currentColor"/> : <Play size={17} fill="currentColor"/>}
        </button>
        <button type="button" className={styles['track__info']} onClick={onSelect} aria-label={`Show information for ${song.title || 'song'}`}>
            {showCover && <Cover url={song.song_cover} small/>}
            <div className={styles['track__details']}>
                <span className={styles['track__title']}>{song.title || 'Untitled track'}</span>
                <span className={styles['track__artist']}>
                    {song.is_explicit && <span className={styles['track__explicit']}>E</span>}
                    {getArtist(song) || fallbackArtist || 'Unknown artist'}
                </span>
            </div>
        </button>
        {typeof initialLike === 'boolean' && <button type="button" className={`${styles['track__like']} ${isLiked ? styles['track__like--active'] : ''}`}
                                                     onClick={toggleLike} disabled={isLoading} aria-pressed={Boolean(isLiked)} aria-label={isLiked ? 'Unlike song' : 'Like song'}>
            <Heart size={19} fill={isLiked ? 'currentColor' : 'none'}/>
        </button>}
        <span className={styles['track__duration']}>{song.duration || '—'}</span>
    </article>;
}