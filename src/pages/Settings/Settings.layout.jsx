import styles from './styles/settingsLayout.module.scss';
import { useSelector } from 'react-redux';
import { Outlet, Link, NavLink } from 'react-router-dom';
import { Settings, UserRound, Mic2 } from 'lucide-react';

export default function SettingsLayout() {
    const user = useSelector(state => state.data.user);
    const artist = useSelector(state => state.data.artist);
    const navClass = ({ isActive }) => `${styles['container']} ${isActive ? styles['container--active'] : ''}`;
    return (
        <div className={styles['settings']}>
            <nav className={styles['settings__header']} aria-label="Settings navigation">
                <NavLink to="/settings/general" className={navClass}>
                    <div className={styles['container__icon']}><Settings size={22}/></div>
                    <div className={styles['container__info']}><div className={styles['container__name']}>General</div><div className={styles['container__description']}>Account settings</div></div>
                </NavLink>
                {user?._id && <Link to={`/page/user/${user._id}`} className={styles['container']}>
                    <div className={styles['container__icon']}>{user.user_avatar_url && user.user_avatar_url !== 'none' ? <img src={user.user_avatar_url} alt=""/> : <UserRound size={22}/>}</div>
                    <div className={styles['container__info']}><div className={styles['container__name']}>{user.user_name || 'Profile'}</div><div className={styles['container__description']}>Personal profile</div></div>
                </Link>}
                {user?._id && <NavLink to="/settings/artist" className={navClass}>
                    <div className={styles['container__icon']}>{artist?.artist_avatar && artist.artist_avatar !== 'none' ? <img src={artist.artist_avatar} alt=""/> : <Mic2 size={22}/>}</div>
                    <div className={styles['container__info']}><div className={styles['container__name']}>{artist?.artist_name || 'Artist'}</div><div className={styles['container__description']}>Artist settings</div></div>
                </NavLink>}
            </nav>
            <div className={styles['settings__main']}><div className={styles['settings__panel']}><Outlet/></div></div>
        </div>
    );
}
