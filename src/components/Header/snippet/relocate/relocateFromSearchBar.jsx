import styles from './relocateFromSearchBar.module.scss';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { setView } from '../../../../lib/redux/pages/viewSlice';
import { useMusicActions } from '../../../../hooks/global/useMusicActions';
import { Music2, Disc3, UserRound } from 'lucide-react';

export function RelocateFromSearchBar({ result }) {
    const dispatch = useDispatch();
    const musicPlayer = useMusicActions();
    const type = result.definition;
    const id = result._id;
    const image = result.song_cover || result.cover || result.user_avatar_url || result.url_avatar || result.artist_avatar;
    const canPlay = typeof result.song_file === 'string' && result.song_file !== 'none' && Boolean(result.song_file.trim());

    const handleClick = () => {
        if (type === 'Artist') dispatch(setView({ view: 'currentArtistPage', value: result }));
        if (type === 'User') dispatch(setView({ view: 'currentUserPage', value: result }));
    };

    const playSong = () => {
        if (!canPlay) return;
        musicPlayer.closeSelectedPlaylist();
        musicPlayer.closeActivePlaylist();
        musicPlayer.setActiveSong({ song: result, index: 0 });
        musicPlayer.selectSong(result);
    };

    const content = <>
        <div className={styles.frame} style={{ width: 50, height: 50, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 8, overflow: 'hidden' }}>
            {image && image !== 'none' ? <img src={image} alt="" style={{ objectFit: 'cover' }}/> :
                type === 'Artist' || type === 'User' ? <UserRound size={22}/> : type === 'Album' ? <Disc3 size={22}/> : <Music2 size={22}/>}
        </div>
        <div className={styles.info} style={{ minWidth: 0, textAlign: 'left' }}>
            <div className={styles.resultData__title}>{result.title || result.artist_name || result.user_name}</div>
            <div className={styles.resultData__definition}>{type}{result.title && result.artist_name ? ` · ${result.artist_name}` : ''}</div>
        </div>
    </>;

    if (type === 'Song') return <button type="button" className={styles.resultData} onClick={playSong} disabled={!canPlay}
        style={{ width: '100%', border: 0, color: 'inherit', background: 'transparent', alignItems: 'center', padding: 8 }}>{content}</button>;
    const paths = { Album: 'album', Artist: 'artist', User: 'user', LikedCollection: 'likedCollection' };
    if (!paths[type]) return null;
    return <Link to={`/page/${paths[type]}/${id}`} onClick={handleClick} className="link-reset">
        <div className={styles.resultData}>{content}</div>
    </Link>;
}
