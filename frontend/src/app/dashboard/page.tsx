'use client';
import ResearchForm from '@/components/forms/ResearchForm';
import LeadList from '@/components/results/LeadList';
import { useResearch } from '@/hooks/useResearch';
import { FileSpreadsheet } from 'lucide-react';

export default function Dashboard() {
    const { ads, lastSheetUrl } = useResearch();

    return (
        <div className="space-y-6 px-4 md:px-0">
            <div className="flex flex-col md:flex-row gap-6">
                {/* Left Column: Form */}
                <div className="w-full md:w-1/3 lg:w-1/4">
                    <ResearchForm />
                </div>

                {/* Right Column: Results */}
                <div className="flex-1 space-y-6">
                    {/* Status Bar */}
                    {lastSheetUrl && (
                        <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-xl flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2">
                            <div className="flex items-center gap-2 font-medium">
                                <FileSpreadsheet className="w-5 h-5" />
                                Research Saved successfully!
                            </div>
                            <a
                                href={lastSheetUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
                            >
                                Open Google Sheet
                            </a>
                        </div>
                    )}

                    <LeadList leads={ads} />
                </div>
            </div>
        </div>
    );
}
