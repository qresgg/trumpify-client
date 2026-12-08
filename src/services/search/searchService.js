import { searchData, searchAlbum, searchUser, searchArtist } from '../search.service';

const routes = { Album: searchAlbum, User: searchUser, Artist: searchArtist };

export const findContent = (type, id) => {
    if (!routes[type]) throw new Error('Unsupported content type');
    return routes[type](id);
};

export const searchContent = async (type, name) => {
    const results = await searchData(name, { type, limit: 10 });
    const normalize = value => String(value || '').trim().toLowerCase();
    const result = results.find(item => normalize(item.artist_name || item.user_name || item.title) === normalize(name));
    if (!result) return null;
    return routes[type] ? findContent(type, result._id) : result;
};
