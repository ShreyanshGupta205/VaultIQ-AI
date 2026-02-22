import React, { useEffect, useState } from 'react';
import { PieChart, Activity, HardDrive, AlertCircle } from 'lucide-react';
import api from '../lib/api';
import { formatBytes } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/analytics')
            .then(res => {
                setData(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="flex items-center justify-center h-full text-blue-400"><Activity className="animate-spin w-8 h-8" /></div>;
    if (!data) return <div className="text-red-400">Failed to load dashboard data.</div>;

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            <header>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">Overview</h1>
                <p className="text-slate-400 mt-1">Monitor your storage patterns and AI insights.</p>
            </header>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Storage Used" value={formatBytes(data.totalStorageUsed)} icon={HardDrive} color="text-blue-400" bg="bg-blue-500/10" />
                <StatCard title="Total Files" value={data.totalFiles} icon={PieChart} color="text-indigo-400" bg="bg-indigo-500/10" />
                <StatCard title="Potential AI Savings" value={formatBytes(data.potentialSavings)} icon={AlertCircle} color="text-emerald-400" bg="bg-emerald-500/10" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Storage by category */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
                    <h2 className="text-xl font-semibold text-slate-100 mb-6">Storage by Category</h2>
                    <div className="space-y-4">
                        {Object.entries(data.sizeStats || {}).map(([cat, size]: any) => (
                            <div key={cat}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-slate-300 font-medium">{cat}</span>
                                    <span className="text-slate-400">{formatBytes(size)}</span>
                                </div>
                                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${cat === 'Images' ? 'bg-pink-500' : cat === 'Videos' ? 'bg-purple-500' : cat === 'Documents' ? 'bg-blue-500' : 'bg-slate-500'}`}
                                        style={{ width: `${data.totalStorageUsed ? (size / data.totalStorageUsed) * 100 : 0}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Largest Files */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-slate-100">Largest Files</h2>
                        <Link to="/files" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">View All</Link>
                    </div>
                    <div className="space-y-3">
                        {data.largestFiles?.map((file: any) => (
                            <div key={file._id} className="flex justify-between items-center p-3 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors border border-slate-800/50">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center shrink-0 text-xs font-bold text-slate-400 uppercase">
                                        {file.originalName.split('.').pop()?.substring(0, 3)}
                                    </div>
                                    <span className="text-slate-300 truncate font-medium text-sm">{file.originalName}</span>
                                </div>
                                <span className="text-slate-400 text-sm whitespace-nowrap shrink-0 ml-4 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">{formatBytes(file.size)}</span>
                            </div>
                        ))}
                        {(!data.largestFiles || data.largestFiles.length === 0) && (
                            <div className="text-slate-500 text-center py-4">No files uploaded yet.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color, bg }: any) {
    return (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex items-start justify-between backdrop-blur-xl group hover:border-slate-700 transition-colors">
            <div>
                <h3 className="text-slate-400 text-sm font-medium mb-2">{title}</h3>
                <p className="text-3xl font-bold text-slate-100 group-hover:bg-gradient-to-br group-hover:from-slate-100 group-hover:to-slate-400 group-hover:bg-clip-text group-hover:text-transparent transition-all">{value}</p>
            </div>
            <div className={`p-3 rounded-xl ${bg}`}>
                <Icon className={`w-6 h-6 ${color}`} />
            </div>
        </div>
    );
}
