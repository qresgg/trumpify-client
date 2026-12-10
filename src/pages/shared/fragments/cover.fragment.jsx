import {useEffect, useState} from "react";
import styles from "./styles/cover.module.scss";
import {Disc3, Heart, Music2} from "lucide-react";
import {hasCover} from "../validation/hasCover";

console.log(styles)

export default function Cover({ url, liked = false, small = false }) {
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [url]);
    return <div className={`${styles['cover']} ${small ? styles['cover--small'] : ''} ${liked ? styles['cover--liked'] : ''}`}>
        {liked ? <Heart fill="currentColor" aria-hidden="true"/> : hasCover(url) && !failed
            ? <img src={url} alt="" onError={() => setFailed(true)}/>
            : small ? <Music2 aria-hidden="true"/> : <Disc3 aria-hidden="true"/>}
    </div>;
}