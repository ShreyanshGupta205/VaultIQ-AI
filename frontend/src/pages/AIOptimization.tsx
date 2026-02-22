import React, { useEffect, useState } from 'react';
import { Sparkles, Trash2, Cpu, FileWarning, CheckCircle } from 'lucide-react';
import api from '../lib/api';
import { formatBytes } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

export default function AIOptimization() {
    const [duplicates, setDuplicates] = useState<any[][]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<string | null>(null);

    useEffect(() => {
        fetchDuplicates();
    }, []);

    const fetchDuplicates = async () => {
        try {
            const { data } = await api.get('/files/dupes');
            setDuplicates(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteSubsequent = async (group: any[]) => {
        // keep the first one, delete the rest
        const toDelete = group.slice(1);
        setDeleting(group[0].sha256Hash);

        try {
            let successCount = 0;
            for (const file of toDelete) {
                await api.delete(`/files/${file._id}`);
                successCount++;
            }
            fetchDuplicates();
            alert(`Successfully deleted ${successCount} duplicate file(s)`);
        } catch (error: any) {
            console.error("Failed to delete duplicates", error);
            alert(`Failed to delete duplicates: ${error.response?.data?.error || error.message}`);
        } finally {
            setDeleting(null);
        }
    };

    const potentialSavings = duplicates.reduce((acc, group) => {
        return acc + (group[0].size * (group.length - 1));
    }, 0);

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <header>
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
                        <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">AI Optimization</h1>
                        <p className="text-slate-400 mt-1">Intelligent insights to optimize your cloud storage space.</p>
                    </div>
                </div>
            </header>

            {/* Duplicate detection analysis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">

                {/* Left column - overall analysis */}
                <div className="space-y-6">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl hover:border-indigo-500/30 transition-colors">
                        <h2 className="text-xl font-semibold text-slate-200 mb-2 flex items-center gap-2">
                            <Cpu className="w-5 h-5 text-indigo-400" />
                            Duplicate Analysis Report
                        </h2>
                        <p className="text-slate-400 text-sm mb-6">Our AI engine has scanned your encrypted files using SHA-256 validation to detect exact replicas safely.</p>

                        <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800/50">
                            <div className="p-4 bg-emerald-500/10 text-emerald-400 rounded-full">
                                <CheckCircle className="w-8 h-8" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-400">Potential Savings</p>
                                <p className="text-3xl font-bold flex items-baseline gap-2 text-slate-100">
                                    {formatBytes(potentialSavings)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col gap-3 text-sm text-slate-400">
                            <div className="flex justify-between items-center bg-slate-800/30 px-4 py-2 rounded">
                                <span>Duplicate Groups Found</span>
                                <span className="text-slate-200 font-bold">{duplicates.length}</span>
                            </div>
                            <div className="flex justify-between items-center bg-slate-800/30 px-4 py-2 rounded">
                                <span>Files That Can Be Deleted</span>
                                <span className="text-slate-200 font-bold">
                                    {duplicates.reduce((acc, g) => acc + g.length - 1, 0)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right column - actionable tasks */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
                    <h2 className="text-xl font-semibold text-slate-200 mb-6 flex items-center gap-2">
                        <FileWarning className="w-5 h-5 text-amber-400" />
                        Suggested Cleanup
                    </h2>

                    <div className="space-y-4">
                        {loading ? (
                            <p className="text-center text-slate-500 py-8">Scanning for duplicates...</p>
                        ) : duplicates.length === 0 ? (
                            <div className="text-center py-12 px-6">
                                <div className="mx-auto w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
                                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                                </div>
                                <h3 className="text-lg font-medium text-slate-200">Your vault is fully optimized!</h3>
                                <p className="text-slate-400 text-sm mt-2">Zero duplicate files found. Excellent storage management.</p>
                            </div>
                        ) : (
                            duplicates.map((group, i) => (
                                <div key={i} className="p-4 border border-slate-800 rounded-xl bg-slate-950/50">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h4 className="font-medium text-slate-200 mb-1">{group[0].originalName}</h4>
                                            <p className="text-sm text-slate-500">{formatBytes(group[0].size)} • {group.length} exact copies found</p>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteSubsequent(group)}
                                            disabled={deleting === group[0].sha256Hash}
                                            className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded text-sm font-medium transition-colors border border-red-500/20 disabled:opacity-50"
                                        >
                                            {deleting === group[0].sha256Hash ? 'Cleaning...' : 'Keep 1, Delete rest'}
                                        </button>
                                    </div>

                                    <div className="space-y-2">
                                        {group.map((file: any, index: number) => (
                                            <div key={file._id} className="flex items-center justify-between text-xs px-3 py-2 bg-slate-900 rounded border border-slate-800/50">
                                                <span className="text-slate-400 truncate w-48">{file.filename || file._id}</span>
                                                <span className="text-slate-500">Uploaded {new Date(file.createdAt).toLocaleDateString()}</span>
                                                {index === 0 ? (
                                                    <span className="text-emerald-500 font-medium px-2 py-0.5 bg-emerald-500/10 rounded">Keep</span>
                                                ) : (
                                                    <span className="text-red-500 font-medium px-2 py-0.5 bg-red-500/10 rounded">Remove</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
