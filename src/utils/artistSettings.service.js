import axios from 'axios';
import { SERVER_API_URL } from '../../../lib/constants';
import { getAccessToken } from '../../../utils/helpful/getGlobalItems';

const request = async (method, path, data) => {
    const token = getAccessToken();
    if (!token) throw new Error('Please sign in again');
    try {
        const response = await axios({
            method,
            url: `${SERVER_API_URL.replace(/\/$/, '')}/settings/${path}`,
            data,
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true
        });
        return response.data;
    } catch (error) {
        const failure = new Error(error.response?.data?.message || error.response?.data?.error || error.message);
        failure.status = error.response?.status;
        throw failure;
    }
};

export const fetchArtistSettings = () => request('get', 'artist-profile');
export const saveArtistSettings = data => request('put', 'artist-profile', data);
export const uploadArtistPhoto = async (type, file) => {
    const data = new FormData();
    data.append(type, file);
    const response = await request('put', `change-artist-${type}`, data);
    // The original avatar endpoint returns bannerUrl by mistake.
    const url = type === 'avatar' ? response.avatarUrl || response.bannerUrl : response.bannerUrl;
    if (!url) throw new Error('Image uploaded but no URL was returned. Reload the profile.');
    return url;
};
