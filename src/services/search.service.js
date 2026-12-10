import axios from 'axios';
import { getAccessToken } from '../utils/helpful/getGlobalItems';
import { SERVER_API_URL } from '../lib/constants';

export const searchRequest = async (endpoint, { params, signal } = {}) => {
    const token = getAccessToken();
    if (!token) throw new Error('Access token is missing');
    const response = await axios.get(`${SERVER_API_URL}/api/${endpoint}`, {
        params,
        signal,
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` }
    });
    const refreshed = response.headers?.['new-access-token'];
    if (refreshed && getAccessToken() === token) localStorage.setItem('accessToken', refreshed);
    return response.data;
};

export const searchData = (q, { type = 'All', limit = 10, signal } = {}) =>
    searchRequest('search', { params: { q, type, limit }, signal });

export const searchAlbum = id => searchRequest(`getAlbumById/${encodeURIComponent(id)}`);
export const searchUser = id => searchRequest(`getUserById/${encodeURIComponent(id)}`);
export const searchArtist = id => searchRequest(`getArtistById/${encodeURIComponent(id)}`);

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