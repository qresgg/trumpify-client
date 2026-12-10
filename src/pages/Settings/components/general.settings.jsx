import styles from '../styles/generalSettings.module.scss';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import { ChangePassword } from './fragments/changePassword.fragment';
import { ChangeEmailFragment } from './fragments/changeEmail.fragment';
import { Link } from 'react-router-dom';
import { UserRound, Mic2, Mail, LockKeyhole, ChevronDown, ArrowUpRight, Settings, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

function ProfileImage({ url, name, artist = false }) {
    const [failed, setFailed] = useState(false);
    return (
        <div className={styles['setting__avatar']}>
            {url && url !== 'none' && !failed
                ? <img src={url} alt="" onError={() => setFailed(true)}/>
                : name ? <span>{name.charAt(0).toUpperCase()}</span>
                    : artist ? <Mic2 size={24}/> : <UserRound size={24}/>}
        </div>
    );
}

export default function GeneralSettings() {
    const user = useSelector(state => state.data.user);
    const artist = useSelector(state => state.data.artist);
    const [activeChange, setActiveChange] = useState(null);
    const [saving, setSaving] = useState(false);
    const reducedMotion = useReducedMotion();
    const toggleChange = (id) => {
        if (!saving) setActiveChange(prev => prev === id ? null : id);
    };
    const animation = {
        initial: { height: 0, opacity: 0 },
        animate: { height: 'auto', opacity: 1 },
        exit: { height: 0, opacity: 0 },
        transition: { duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }
    };

    return (
        <div className={styles['setting']}>
            <header className={styles['setting__header']}>
                <div className={styles['setting__eyebrow']}><Settings size={15}/> YOUR ACCOUNT</div>
                <h1>General settings</h1>
                <p>Manage your profile, email and account security.</p>
            </header>
            {!user?._id ? <div className={styles['setting__empty']}>Your account information is not available yet.</div> : (
                <>
                    <section className={styles['setting__section']}>
                        <div className={styles['setting__heading']}><h2>Profiles</h2><p>Manage how you appear on Trumpify.</p></div>
                        <div className={styles['setting__card']}>
                            <div className={styles['setting__item']}>
                                <div className={styles['setting__container']}>
                                    <ProfileImage key={user.user_avatar_url} url={user.user_avatar_url} name={user.user_name}/>
                                    <div className={styles['setting__info']}><div className={styles['setting__name']}>{user.user_name || 'Your profile'}</div><div className={styles['setting__data']}>Personal account</div></div>
                                </div>
                                <Link to={`/page/user/${user._id}`} className={styles['setting__button']}>View profile <ArrowUpRight size={15}/></Link>
                            </div>
                            <div className={styles['setting__item']}>
                                <div className={styles['setting__container']}>
                                    <ProfileImage key={artist?.artist_avatar} url={artist?.artist_avatar} name={artist?.artist_name} artist/>
                                    <div className={styles['setting__info']}><div className={styles['setting__name']}>{artist?._id ? artist.artist_name : 'Artist profile'}</div><div className={styles['setting__data']}>{artist?._id ? 'Your artist account' : 'Start releasing your music'}</div></div>
                                </div>
                                <Link to={artist?._id ? `/page/artist/${artist._id}` : '/create/artist'} className={`${styles['setting__button']} ${!artist?._id ? styles['setting__button--primary'] : ''}`}>{artist?._id ? 'View profile' : 'Create artist'} <ArrowUpRight size={15}/></Link>
                            </div>
                        </div>
                    </section>
                    <section className={styles['setting__section']}>
                        <div className={styles['setting__heading']}><h2>Account & security</h2><p>Keep your sign-in details up to date.</p></div>
                        <div className={styles['setting__card']}>
                            <div className={styles['setting__item']}>
                                <div className={styles['setting__container']}>
                                    <div className={styles['setting__icon']}><Mail size={22}/></div>
                                    <div className={styles['setting__info']}><div className={styles['setting__name']}>Email address</div><div className={styles['setting__data']}>{user.user_email || 'Not available'}</div></div>
                                </div>
                                <button type="button" disabled={saving} aria-expanded={activeChange === 1} aria-controls="settings-email" className={styles['setting__button']} onClick={() => toggleChange(1)}>{activeChange === 1 ? 'Close' : 'Change email'} <ChevronDown size={16} className={activeChange === 1 ? styles['setting__arrow--open'] : ''}/></button>
                            </div>
                            <AnimatePresence initial={false}>
                                {activeChange === 1 && <motion.div key="email" id="settings-email" className={styles['setting__expand']} {...animation}><ChangeEmailFragment onCancel={() => setActiveChange(null)} onSaving={setSaving}/></motion.div>}
                            </AnimatePresence>
                            <div className={styles['setting__item']}>
                                <div className={styles['setting__container']}>
                                    <div className={styles['setting__icon']}><LockKeyhole size={22}/></div>
                                    <div className={styles['setting__info']}><div className={styles['setting__name']}>Password</div><div className={styles['setting__data']}>••••••••••••</div></div>
                                </div>
                                <button type="button" disabled={saving} aria-expanded={activeChange === 2} aria-controls="settings-password" className={styles['setting__button']} onClick={() => toggleChange(2)}>{activeChange === 2 ? 'Close' : 'Change password'} <ChevronDown size={16} className={activeChange === 2 ? styles['setting__arrow--open'] : ''}/></button>
                            </div>
                            <AnimatePresence initial={false}>
                                {activeChange === 2 && <motion.div key="password" id="settings-password" className={styles['setting__expand']} {...animation}><ChangePassword onCancel={() => setActiveChange(null)} onSaving={setSaving}/></motion.div>}
                            </AnimatePresence>
                        </div>
                    </section>
                    <div className={styles['setting__note']}><ShieldCheck size={20}/><p>Use a strong, unique password for your soundwave account.</p></div>
                </>
            )}
        </div>
    );
}
