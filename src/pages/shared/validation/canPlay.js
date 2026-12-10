import {hasCover} from "./hasCover";

export const canPlay = song => Boolean(song?._id && hasCover(song.song_file));