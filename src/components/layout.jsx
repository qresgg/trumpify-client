import styles from "./layout.module.scss";

import {useState, useEffect, useRef} from "react";
import { useAuth } from "../hooks/useAuth";
import { useDispatch } from "react-redux";
import { setData as setReduxData } from "../lib/redux/data/dataSlice";
import { checkAuth } from "../services/auth/authService";
import { setAuthenticated } from "../lib/redux/data/dataSlice";
import { useNavigate } from "react-router-dom";

import { fetchUserDataMy } from "../services/user.service";
import { PlayingNowBar } from "../shared/components/playingNowBar";

import {Auth} from "./Auth/auth";
import { Header } from "./Header/header";
import { Main } from "./Main/main";
import {Footer} from "./Footer/footer";
import {useDeviceDetect} from "../hooks/global/useDeviceDetect";

export function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const audioRef = useRef(null);
  const { isAuthenticated, message } = useAuth();
  const [isAuthed, setAuthed] = useState(false);
  const [isChecking, setChecking] = useState(true);
  const deviceType = useDeviceDetect();

  useEffect(() => {
    let active = true;
    const showAuth = () => {
      setAuthed(false);
      if (!['/login', '/register'].includes(window.location.pathname)) {
        navigate('/login', { replace: true });
      }
    };

    const authenticateUser = async () => {
      setChecking(true);
      try {
        const token = await checkAuth();
        if (!active) return;
        if (!token) {
          showAuth();
          return;
        }

        // Load the account BEFORE mounting Header, Main and Footer.
        const userData = await fetchUserDataMy();
        if (!active) return;
        if (!/^[a-f0-9]{24}$/i.test(String(userData?.user?._id ?? ''))) {
          throw new Error('Invalid or missing user ID');
        }
        dispatch(setReduxData(userData));
        setAuthed(true);
        if (['/login', '/register'].includes(window.location.pathname)) {
          navigate('/', { replace: true });
        }
      } catch (error) {
        if (!active) return;
        console.error('An error occurred during authentication:', error);
        showAuth();
        dispatch(setAuthenticated(false));
      } finally {
        if (active) setChecking(false);
      }
    };

    authenticateUser();
    return () => { active = false; };
  }, [dispatch, isAuthenticated]);

  return (
    <div className={styles['layout']}>
      {isChecking ? (
        <div role="status" aria-live="polite" style={{ margin: "auto", padding: "24px", color: "#a2e7b9" }}>Loading your account...</div>
      ) : isAuthed ? (
        <div className={styles['layout__container']}>
          <>
                <audio ref={audioRef} />
                <Header />
                <Main audioRef={audioRef} />
                {deviceType === "mobile" && ( <PlayingNowBar audioRef={audioRef} />)}
                <Footer audioRef={audioRef} />
          </>
        </div>
      ) : (
        <>
          <Auth success={message.success} error={message.error} />
        </>
      )}
    </div>
  );
}
