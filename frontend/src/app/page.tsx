'use client';
import { useAuth } from '@/hooks/useAuth';
import GoogleLogin from '@/components/auth/GoogleLogin';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Home() {
    const { isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (isAuthenticated) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, router]);

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 py-4">
                <div className="container mx-auto px-6 flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <span className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-lg">L</span>
                        LeadGen AI
                    </h1>
                    <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
                        <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
                        <a href="#how-it-works" className="hover:text-blue-600 transition-colors">How it works</a>
                    </nav>
                </div>
            </header>

            {/* Hero */}
            <main className="flex-grow">
                <div className="container mx-auto px-6 py-20 md:py-32 flex flex-col md:flex-row items-center gap-12">
                    <div className="flex-1 space-y-8 text-center md:text-left">
                        <h2 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
                            Automate Your <br />
                            <span className="text-blue-600">Local Lead Research</span>
                        </h2>
                        <p className="text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto md:mx-0">
                            Find and analyze local business leads in seconds using AI.
                            Get insights, quality scores, and export directly to Google Sheets.
                        </p>
                        <div className="flex flex-col md:flex-row gap-4 justify-center md:justify-start">
                            <div className="bg-white p-2 rounded-full shadow-lg border border-gray-100 inline-block">
                                <GoogleLogin />
                            </div>
                        </div>
                        <p className="text-sm text-gray-500">No credit card required • Free tier execution</p>
                    </div>

                    <div className="flex-1 w-full max-w-lg">
                        <div className="relative bg-white p-8 rounded-2xl shadow-xl border border-gray-100 rotate-1 hover:rotate-0 transition-transform duration-500">
                            <div className="absolute -top-4 -right-4 bg-blue-600 text-white px-4 py-2 rounded-lg font-bold shadow-lg">
                                Score: 9/10
                            </div>
                            <div className="space-y-4">
                                <div className="h-4 w-3/4 bg-gray-100 rounded"></div>
                                <div className="h-4 w-1/2 bg-gray-100 rounded"></div>
                                <div className="h-24 w-full bg-slate-50 rounded-lg border border-slate-100 p-4">
                                    <div className="flex gap-2 mb-2">
                                        <span className="h-3 w-3 rounded-full bg-red-400"></span>
                                        <span className="h-3 w-3 rounded-full bg-yellow-400"></span>
                                        <span className="h-3 w-3 rounded-full bg-green-400"></span>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="h-2 w-full bg-gray-200 rounded"></div>
                                        <div className="h-2 w-5/6 bg-gray-200 rounded"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features */}
                <section id="features" className="bg-white py-20">
                    <div className="container mx-auto px-6">
                        <div className="text-center max-w-2xl mx-auto mb-16">
                            <h3 className="text-3xl font-bold text-gray-900 mb-4">Why use LeadGen AI?</h3>
                            <p className="text-gray-600">Stop manually searching Google Maps and checking websites one by one.</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-12">
                            <div className="p-6 rounded-xl bg-slate-50 border border-slate-100 hover:shadow-lg transition-shadow">
                                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <h4 className="text-xl font-bold text-gray-900 mb-2">AI Analysis</h4>
                                <p className="text-gray-600">Gemini AI analyzes website issues, missing assets, and assigns a quality score.</p>
                            </div>
                            <div className="p-6 rounded-xl bg-slate-50 border border-slate-100 hover:shadow-lg transition-shadow">
                                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
                                    <ArrowRight className="w-6 h-6" />
                                </div>
                                <h4 className="text-xl font-bold text-gray-900 mb-2">Instant Export</h4>
                                <p className="text-gray-600">One-click export to Google Sheets with all contact details organized.</p>
                            </div>
                            <div className="p-6 rounded-xl bg-slate-50 border border-slate-100 hover:shadow-lg transition-shadow">
                                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <h4 className="text-xl font-bold text-gray-900 mb-2">Smart Filtering</h4>
                                <p className="text-gray-600">Focus only on high-priority leads that actually need your services.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="bg-gray-50 border-t border-gray-200 py-12">
                <div className="container mx-auto px-6 text-center text-gray-500">
                    <p>&copy; {new Date().getFullYear()} LeadGen AI. Built with Gemini & Next.js.</p>
                </div>
            </footer>
        </div>
    );
}
