import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const apiInstance = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to add token
apiInstance.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        // We can read from localStorage directly or use the hook state if accessible outside hook
        // Reading from localStorage where Zustand persits is easiest for vanilla JS axios
        try {
            const storage = localStorage.getItem('auth-storage');
            if (storage) {
                const { state } = JSON.parse(storage);
                if (state?.token) {
                    config.headers['x-auth-token'] = state.token;
                }
            }
        } catch (e) {
            // ignore
        }
    }
    return config;
});

const api = {
    auth: {
        googleLogin: (code: string) => apiInstance.post('/auth/google', { code }),
        verify: () => apiInstance.get('/auth/verify'),
    },
    research: {
        start: (data: { location: string; category: string; limit: number }) =>
            apiInstance.post('/research/start', data),
        getHistory: () => apiInstance.get('/research/history'),
    },
};

export default api;
