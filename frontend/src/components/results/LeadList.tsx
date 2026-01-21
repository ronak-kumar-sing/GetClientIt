'use client';
import { ExternalLink, MapPin, Phone, Star, AlertCircle, CheckCircle } from 'lucide-react';

interface Lead {
    name: string;
    address: string;
    phone?: string;
    website?: string;
    rating?: number;
    reviews?: number;
    analysis?: {
        category: string;
        lead_quality_score: number;
        priority_level: string;
        missing_assets: string[];
        recommended_services: string[];
    };
}

interface LeadListProps {
    leads: Lead[];
}

export default function LeadList({ leads }: LeadListProps) {
    if (!leads || leads.length === 0) {
        return (
            <div className="text-center py-10 text-gray-500">
                No leads found yet. Start a search above!
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Results ({leads.length})</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
                {leads.map((lead, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <h4 className="text-lg font-bold text-gray-900">{lead.name}</h4>
                                <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full mt-1">
                                    {lead.analysis?.category || 'Business'}
                                </span>
                            </div>
                            <div className={`
                flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold
                ${(lead.analysis?.lead_quality_score || 0) >= 8 ? 'bg-green-100 text-green-700' :
                                    (lead.analysis?.lead_quality_score || 0) >= 6 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}
              `}>
                                Score: {lead.analysis?.lead_quality_score || 0}/10
                            </div>
                        </div>

                        <div className="space-y-2 text-sm text-gray-600 mb-4">
                            <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                {lead.address}
                            </div>
                            {lead.phone && (
                                <div className="flex items-center gap-2">
                                    <Phone className="w-4 h-4" />
                                    {lead.phone}
                                </div>
                            )}
                            {lead.website ? (
                                <div className="flex items-center gap-2 text-blue-600">
                                    <ExternalLink className="w-4 h-4" />
                                    <a href={lead.website} target="_blank" rel="noopener noreferrer" className="hover:underline truncate max-w-[250px]">
                                        {lead.website}
                                    </a>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-red-500">
                                    <AlertCircle className="w-4 h-4" />
                                    <span>Missing Website</span>
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <Star className="w-4 h-4 text-yellow-500" />
                                <span>{lead.rating} ({lead.reviews} reviews)</span>
                            </div>
                        </div>

                        <div className="border-t pt-3 mt-3">
                            <div className="mb-2">
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Missing Assets</span>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {lead.analysis?.missing_assets?.length ? (
                                        lead.analysis.missing_assets.map((asset, i) => (
                                            <span key={i} className="bg-red-50 text-red-600 text-xs px-2 py-0.5 rounded border border-red-100">
                                                {asset}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-sm text-green-600 flex items-center gap-1">
                                            <CheckCircle className="w-3 h-3" /> Good Online Presence
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div>
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recommended Pitch</span>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {lead.analysis?.recommended_services?.map((service, i) => (
                                        <span key={i} className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded border border-blue-100">
                                            {service}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                    </div>
                ))}
            </div>
        </div>
    );
}
