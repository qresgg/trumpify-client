import Registration from './components/registration';
import Login from './components/login';
import styles from './auth.module.scss';
import logo from '../../assets/logo/logoMain.png';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Headphones, Library, Music2 } from 'lucide-react';

export function Auth() {
    const { pathname } = useLocation();
    const isRegistration = pathname === '/register';

    return (
        <main className={styles['auth']}>
            <div className={styles['auth__shell']}>
                <aside className={styles['auth__intro']} aria-label="About Trumpify">
                    <div className={styles['auth__eyebrow']}><Headphones size={16} /> YOUR SOUND. YOUR SPACE.</div>
                    <div className={styles['auth__art']} aria-hidden="true">
                        <div className={styles['auth__record']}><div><Music2 size={34} /></div></div>
                        <div className={styles['auth__art-label']}><Music2 size={18} /> Made for music lovers.</div>
                    </div>
                    <div className={styles['auth__intro-copy']}>
                        <h2>Music feels<br />different here.</h2>
                        <p>Discover new releases, save the tracks you love and share your own sound.</p>
                        <span><Library size={16} /> All your music, in one place.</span>
                    </div>
                </aside>
                <section className={styles['auth__panel']}>
                    <Link to="/login" className={styles['auth__logo']} aria-label="Trumpify login"><img src={logo} alt="Trumpify" /></Link>
                    <nav className={styles['auth__tabs']} aria-label="Account access">
                        <Link to="/login" aria-current={!isRegistration ? 'page' : undefined}>Log in</Link>
                        <Link to="/register" aria-current={isRegistration ? 'page' : undefined}>Sign up</Link>
                    </nav>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Registration />} />
                    </Routes>
                    <div className={styles['auth__footer']}>SOUNDWAVE <span /> MADE FOR THE LOVE OF MUSIC</div>
                </section>
            </div>
        </main>
    );
}
