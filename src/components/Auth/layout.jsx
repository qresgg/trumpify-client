import styles from "./layout.module.scss";

import {useState, useEffect, useRef} from "react";
import { useAuth } from "../hooks/useAuth";
import { useDispatch, useSelector } from "react-redux";
import { setData as setReduxData } from "../lib/redux/data/dataSlice";
import { checkAuth } from "../services/auth/authService";
import { setAuthenticated } from "../lib/redux/data/dataSlice";
import _ from 'lodash';
import { useNavigate } from "react-router-dom";

import { fetchUserDataMy } from "../services/user.service";
import { PlayingNowBar } from "../shared/components/playingNowBar";
import {isMobileDevice} from "../utils/global/getDeviceType";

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
  const deviceType = useDeviceDetect();

  useEffect(() => {
    const authenticateUser = async () => {
      try {
        const token = await checkAuth();
        if (token) {
          console.log('authed')
          setAuthed(true);
          const userData = await fetchUserDataMy();
          dispatch(setReduxData(userData));
        } else {
          console.log('not authed')
          setAuthed(false);
          // Preserve direct links to the registration page.
          if (!['/login', '/register'].includes(window.location.pathname)) {
            navigate('/login', { replace: true });
          }
        }
      } catch (error) {
        console.error('An error occurred during authentication:', error);
        dispatch(setAuthenticated(false));
      }
    };

    authenticateUser();
  }, [dispatch, isAuthenticated]);

  return (
    <div className={styles['layout']}>
      {isAuthed ? (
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
