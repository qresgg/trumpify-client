import axios from 'axios';
import { getAccessToken } from '../../../utils/helpful/getGlobalItems';
import { SERVER_API_URL } from '../../../lib/constants';

// Same existing endpoints, without logging credentials or request bodies.
const changeAccount = async (endpoint, data) => {
    const token = getAccessToken();
    if (!token) throw new Error('Access token is missing');
    try {
        const response = await axios.put(`${SERVER_API_URL}/user/${endpoint}My`, data, {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true
        });
        return response.data;
    } catch (error) {
        const message = error.response?.data?.message || error.response?.data?.error;
        throw new Error(typeof message === 'string' ? message : error.message || 'Request failed');
    }
};

export const changeEmail = (data) => changeAccount('changeEmail', data);
export const changePassword = (data) => changeAccount('changePassword', data);
