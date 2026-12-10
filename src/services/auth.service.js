import {basicRequest, basicRequestUnsecured} from "./shared/request.pattern.js";
import {getAccessToken} from "../utils/helpful/getGlobalItems";
import axios from "axios";
import {SERVER_API_URL} from "../lib/constants";

const route = 'auth';
const apiClient = axios.create({
    baseURL: SERVER_API_URL,
    withCredentials: true,
});

apiClient.interceptors.request.use(
    async (config) => {
        const token = getAccessToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

apiClient.interceptors.response.use(
    response => {
        const newToken = response.headers['new-access-token'];
        if (newToken) {
            localStorage.setItem('accessToken', newToken);
        }
        return response;
    },
    async error => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const response = await axios.post(`${SERVER_API_URL}/auth/token`, {}, {
                    withCredentials: true
                });

                const newToken = response.data.access_token;
                localStorage.setItem('accessToken', newToken);
                originalRequest.headers.Authorization = `Bearer ${newToken}`;

                return apiClient(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem('accessToken');
                window.location.href = '/login';
            }
        }

        return Promise.reject(error);
    }
);


export const login = async (email, password) => {
    try{
        const result = await basicRequestUnsecured({
            method: 'post',
            route,
            endpoint: "login",
            data: { email, password }
        })
        localStorage.setItem('accessToken', result.access_token);
        return result;
    } catch (error){
        throw new Error(error);
    }
}

export const register = async (username, email, password) => {
    try{
        return await basicRequestUnsecured({
            method: 'post',
            route,
            endpoint: "register",
            data: { username, email, password }
        })
    } catch (error){
        throw new Error(error);
    }
}

export const logout = async () => {
    try{
        localStorage.removeItem("accessToken");
        await basicRequestUnsecured({
            method: 'post',
            route,
            endpoint: "logout"
        });
        window.location.reload();
    } catch (error){
        throw new Error(error);
    }
}

export const checkAuth = async () => {
    const token = getAccessToken();
    if (!token) return null;

    try{
        await apiClient.post('/auth/verify', {});
        return token;
    } catch (error){
        console.error('Token verification failed: ', error);
        return null;
    }
};