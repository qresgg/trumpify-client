import styles from './styles/userProfilePage.module.scss';
import { InfoChange } from './snippets/changeUserInfo.snippet';
import { setView, setModalView } from '../../lib/redux/pages/viewSlice';
import { MainLoadingSkeleton } from '../../shared/loaders/main.loading-skeleton';
import { useModal } from '../../hooks/global/useModal';
import { fetchUserDataById } from '../../services/user.service';

import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { UserRound, Pencil, Settings, Heart, ChevronRight, Disc3, Mic2, RefreshCw } from 'lucide-react';

function ProfileAvatar({ avatar, name }) {
    const [failed, setFailed] = useState(false);
    const hasAvatar = avatar && avatar !== 'none' && !failed;

    return (
        <div className={styles['profile__userImage']}>
            {hasAvatar ? (
                <img src={avatar} alt={`${name}'s avatar`} onError={() => setFailed(true)}/>
            ) : (
                <span>{name ? name.charAt(0).toUpperCase() : <UserRound size={56}/>}</span>
            )}
        </div>
    );
}

export default function UserProfilePage() {
    const dispatch = useDispatch();
    const { id } = useParams();
    const modal = useModal();
    const reducedMotion = useReducedMotion();

    const { currentUserPage } = useSelector(state => state.view);
    const { modalStateUserPage } = useSelector(state => state.view.modal);
    const { user, artist } = useSelector(state => state.data);
    const [request, setRequest] = useState({ id: null, loading: true, error: null });
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;
        if (!id) return;

        const fetchUserData = async () => {
            setRequest({ id, loading: true, error: null });
            try {
                const res = await fetchUserDataById(id);
                if (!active) return;
                if (!res?._id) throw new Error('Profile not found');
                dispatch(setView({ view: 'currentUserPage', value: res }));
                setRequest({ id, loading: false, error: null });
            } catch (error) {
                if (!active) return;
                console.error('Profile error', error);
                setRequest({ id, loading: false, error: 'Unable to load this profile.' });
            }
        };
        fetchUserData();

        return () => { active = false; };
    }, [id, dispatch, retry]);

    useEffect(() => {
        return () => {
            dispatch(setModalView({ view: 'modalStateUserPage', value: false }));
            dispatch(setModalView({ view: 'modalStateShowCropperUserPage', value: false }));
        };
    }, [id, dispatch]);

    const isCurrentProfile = String(currentUserPage?._id) === String(id);
    const isOwnProfile = isCurrentProfile && currentUserPage?.edit_permission && String(user?._id) === String(id);
    const profile = isOwnProfile ? { ...currentUserPage, ...user } : currentUserPage;
    const hasArtist = isOwnProfile && artist?._id;
    const likedCount = user?.user_likedSongsCount;

    if (request.id !== id || request.loading) return <MainLoadingSkeleton/>;

    if (request.error || !isCurrentProfile) {
        return (
            <div className={styles['profile']}>
                <div className={styles['profile__empty']}>
                    <UserRound size={32}/>
                    <h2>Profile unavailable</h2>
                    <p>{request.error || 'Unable to find this profile.'}</p>
                    <button type="button" onClick={() => setRetry(value => value + 1)}>
                        <RefreshCw size={16}/> Try again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={styles['profile']}>
            <motion.div
                key={id}
                className={styles['profile__container']}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.28 }}
            >
                <div className={styles['profile__title']}>
                    <div className={styles['profile__decoration']} aria-hidden="true"><Disc3/></div>
                    <div className={styles['profile__addition']}>
                        <div className={styles['profile__avatar']}>
                            <ProfileAvatar key={`${id}-${profile?.user_avatar_url}`} avatar={profile?.user_avatar_url} name={profile?.user_name}/>
                            {isOwnProfile && (
                                <button type="button" title="Edit profile photo" aria-label="Edit profile photo" className={styles['profile__avatarEdit']} onClick={() => modal.openModal('userPage')}>
                                    <Pencil size={18}/>
                                </button>
                            )}
                        </div>
                        <div className={styles['profile__info']}>
                            <div className={styles['profile__infoLabel']}><UserRound size={14}/> {isOwnProfile ? 'Your profile' : 'Listener profile'}</div>
                            <h1 className={styles['profile__infoName']}>{profile?.user_name || 'User'}</h1>
                            <p className={styles['profile__infoDescription']}>{isOwnProfile ? 'Your music. Your space.' : 'Trumpify listener'}</p>
                            {isOwnProfile && (
                                <div className={styles['profile__actions']}>
                                    <button type="button" className={styles['profile__edit']} onClick={() => modal.openModal('userPage')}>
                                        <Pencil size={16}/> Edit profile
                                    </button>
                                    <Link to="/settings/general" className={styles['profile__settings']}><Settings size={17}/> Settings</Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                {isOwnProfile && (
                    <section className={styles['profile__statistic']}>
                        <div className={styles['profile__sectionTitle']}>
                            <h2>Your music</h2>
                            <p>Everything you love, in one place.</p>
                        </div>
                        <div className={styles['profile__cards']}>
                            {user?.user_library && (
                                <Link to={`/page/collection/liked/${user.user_library}`} className={styles['profile__card']}>
                                    <div className={`${styles['profile__cardIcon']} ${styles['profile__cardIcon--liked']}`}><Heart size={26} fill="currentColor"/></div>
                                    <div className={styles['profile__cardInfo']}>
                                        <strong>Liked songs</strong>
                                        <span>{typeof likedCount === 'number' ? `${likedCount} ${likedCount === 1 ? 'song' : 'songs'}` : 'Your favorite tracks'}</span>
                                    </div>
                                    <ChevronRight size={19}/>
                                </Link>
                            )}
                            {hasArtist && (
                                <Link to={`/page/artist/${artist._id}`} className={styles['profile__card']}>
                                    <div className={styles['profile__cardIcon']}><Mic2 size={26}/></div>
                                    <div className={styles['profile__cardInfo']}><strong>Artist profile</strong><span>{artist.artist_name}</span></div>
                                    <ChevronRight size={19}/>
                                </Link>
                            )}
                            {!hasArtist && (
                                <Link to="/create/artist" className={styles['profile__card']}>
                                    <div className={styles['profile__cardIcon']}><Mic2 size={26}/></div>
                                    <div className={styles['profile__cardInfo']}><strong>Become an artist</strong><span>Create your artist profile</span></div>
                                    <ChevronRight size={19}/>
                                </Link>
                            )}
                        </div>
                    </section>
                )}
            </motion.div>
            <AnimatePresence>
                {modalStateUserPage && isOwnProfile && <InfoChange key="edit-profile"/>}
            </AnimatePresence>
        </div>
    );
}
