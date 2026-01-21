import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/services/api';

interface User {
    id: string;
    name: string;
    email: string;
    picture: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (code: string) => Promise<void>;
    logout: () => void;
}

export const useAuth = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            login: async (code: string) => {
                try {
                    const response = await api.auth.googleLogin(code);
                    const { user, token } = response.data;
                    set({ user, token, isAuthenticated: true });
                } catch (error) {
                    throw error;
                }
            },
            logout: () => {
                set({ user: null, token: null, isAuthenticated: false });
                window.location.href = '/';
            },
        }),
        {
            name: 'auth-storage',
        }
    )
);
