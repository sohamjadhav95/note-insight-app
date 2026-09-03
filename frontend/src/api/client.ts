import axios from 'axios';
import { auth } from './firebase';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.request.use(async (config) => {
    const currentUser = auth.currentUser;
    if (currentUser) {
        try {
            const token = await currentUser.getIdToken();
            if (config.headers) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (e) {
            console.error("Failed to fetch Firebase token", e);
        }
    }
    return config;
});

export default apiClient;