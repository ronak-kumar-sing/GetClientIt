import { create } from 'zustand';
import api from '@/services/api';

interface ResearchState {
    isLoading: boolean;
    ads: any[]; // Using generic any for now, better to define shared interface
    lastSheetUrl: string | null;
    startResearch: (data: { location: string; category: string; limit: number }) => Promise<void>;
    reset: () => void;
}

export const useResearch = create<ResearchState>((set) => ({
    isLoading: false,
    ads: [],
    lastSheetUrl: null,
    startResearch: async (data) => {
        set({ isLoading: true, ads: [], lastSheetUrl: null });
        try {
            const response = await api.research.start(data);
            set({
                ads: response.data.results,
                lastSheetUrl: response.data.sheetUrl,
                isLoading: false
            });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },
    reset: () => set({ ads: [], lastSheetUrl: null })
}));
