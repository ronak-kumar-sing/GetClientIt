'use client';
import { useState } from 'react';
import { useResearch } from '@/hooks/useResearch'; // We'll create this next
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

export default function ResearchForm() {
    const { startResearch, isLoading } = useResearch();

    const [formData, setFormData] = useState({
        location: '',
        category: '',
        limit: 10
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.location || !formData.category) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            await startResearch(formData);
            toast.success('Research started! This may take a minute.');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Research failed to start');
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Start New Research</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Location
                    </label>
                    <input
                        type="text"
                        placeholder="e.g., Ludhiana, Punjab"
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        disabled={isLoading}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Business Category
                    </label>
                    <input
                        type="text"
                        placeholder="e.g., restaurants, dentists"
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        disabled={isLoading}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lead Limit (1-50)
                    </label>
                    <input
                        type="number"
                        min="1"
                        max="50"
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        value={formData.limit}
                        onChange={(e) => setFormData({ ...formData, limit: parseInt(e.target.value) })}
                        disabled={isLoading}
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Researching...
                        </>
                    ) : (
                        'Start Research'
                    )}
                </button>
            </form>
        </div>
    );
}
