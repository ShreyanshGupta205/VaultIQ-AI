import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ShieldCheck, Database, Zap } from 'lucide-react';
import api from '../lib/api';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const endpoint = isLogin ? '/auth/login' : '/auth/register';
            const { data } = await api.post(endpoint, { email, password });
            localStorage.setItem('vaultiq_token', data.token);
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.error || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex">
            {/* Left side - Branding & Features */}
            <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-slate-900 to-slate-950 border-r border-slate-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
                <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
                <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />

                <div className="relative z-10 flex items-center gap-3">
                    <Sparkles className="w-8 h-8 text-blue-400" />
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">VaultIQ AI</h1>
                </div>

                <div className="relative z-10 space-y-8">
                    <h2 className="text-4xl font-light text-slate-100 leading-tight">
                        Secure, intelligent,<br />
                        <span className="font-bold text-blue-400">cloud storage</span> for the future.
                    </h2>

                    <div className="space-y-6">
                        <Feature icon={ShieldCheck} title="Military-Grade Encryption" desc="AES-256 bit encryption keeps your files safe." />
                        <Feature icon={Database} title="AI-Powered Optimization" desc="Detect duplicates and save storage costs." />
                        <Feature icon={Zap} title="Instant Categorization" desc="Smart tags and folders organized automatically." />
                    </div>
                </div>

                <div className="relative z-10 text-slate-500 text-sm">
                    &copy; {new Date().getFullYear()} VaultIQ Systems. All rights reserved.
                </div>
            </div>

            {/* Right side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
                <div className="w-full max-w-md space-y-8 relative z-10">
                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-slate-100">{isLogin ? 'Welcome back' : 'Create an account'}</h2>
                        <p className="mt-2 text-slate-400">
                            {isLogin ? 'Enter your credentials to access your vault.' : 'Get started with intelligent storage today.'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 mt-8">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-slate-500"
                                    placeholder="vault@example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-slate-500"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 px-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white rounded-xl font-medium transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                        </button>
                    </form>

                    <p className="text-center text-slate-400 mt-6">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
                        >
                            {isLogin ? 'Sign up' : 'Sign in'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}

function Feature({ icon: Icon, title, desc }: any) {
    return (
        <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                <Icon className="w-6 h-6 text-blue-400" />
            </div>
            <div>
                <h3 className="font-semibold text-slate-200">{title}</h3>
                <p className="text-slate-400 text-sm mt-1">{desc}</p>
            </div>
        </div>
    );
}
