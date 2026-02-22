import React, { useEffect, useState } from 'react';
import { Download, Trash2, File as FileIcon, Search, Tag, Eye } from 'lucide-react';
import api from '../lib/api';
import { formatBytes } from '../lib/utils';

export default function FileManager() {
    const [files, setFiles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    useEffect(() => {
        fetchFiles();
    }, []);

    const fetchFiles = async () => {
        try {
            const { data } = await api.get('/files');
            setFiles(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await api.delete(`/files/${id}`);
            fetchFiles();
            alert('File deleted successfully');
        } catch (err: any) {
            console.error('Failed to delete', err);
            alert(`Failed to delete file: ${err.response?.data?.error || err.message}`);
        }
    };

    const handleDownload = async (id: string, name: string) => {
        try {
            const response = await api.get(`/files/download/${id}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', name);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
        } catch (err) {
            console.error('Download failed', err);
        }
    };

    const filteredFiles = files.filter(f =>
        f.originalName.toLowerCase().includes(search.toLowerCase()) &&
        (categoryFilter === 'All' || f.category === categoryFilter)
    );

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">File Manager</h1>
                    <p className="text-slate-400 mt-1">Manage, download, and organize your encrypted files.</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search files..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-full sm:w-64"
                        />
                    </div>
                    <select
                        value={categoryFilter}
                        onChange={e => setCategoryFilter(e.target.value)}
                        className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 focus:outline-none focus:border-blue-500"
                    >
                        <option value="All">All Categories</option>
                        <option value="Images">Images</option>
                        <option value="Documents">Documents</option>
                        <option value="Videos">Videos</option>
                        <option value="Others">Others</option>
                    </select>
                </div>
            </header>

            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900 text-slate-400 text-sm border-b border-slate-800">
                                <th className="px-6 py-4 font-medium">Name & Category</th>
                                <th className="px-6 py-4 font-medium hidden md:table-cell">AI Tags</th>
                                <th className="px-6 py-4 font-medium">Size</th>
                                <th className="px-6 py-4 font-medium">Uploaded Date</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">Loading files...</td>
                                </tr>
                            ) : filteredFiles.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">No files found.</td>
                                </tr>
                            ) : (
                                filteredFiles.map((file) => (
                                    <tr key={file._id} className="hover:bg-slate-800/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 rounded-lg bg-slate-800 text-blue-400">
                                                    <FileIcon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-200">{file.originalName}</p>
                                                    <p className="text-xs text-slate-500 mt-1">{file.category}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 hidden md:table-cell">
                                            <div className="flex flex-wrap gap-2">
                                                {file.isSensitive && <span className="px-2 py-1 bg-red-500/10 text-red-400 text-xs rounded border border-red-500/20">Sensitive</span>}
                                                {file.tags?.map((tag: string) => (
                                                    <span key={tag} className="px-2 py-1 bg-slate-800 text-slate-300 text-xs rounded border border-slate-700 flex items-center gap-1">
                                                        <Tag className="w-3 h-3" /> {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-300 whitespace-nowrap">
                                            {formatBytes(file.size)}
                                        </td>
                                        <td className="px-6 py-4 text-slate-400 text-sm whitespace-nowrap">
                                            {new Date(file.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleDownload(file._id, file.originalName)}
                                                    className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
                                                    title="Download & Decrypt"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(file._id)}
                                                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                                    title="Delete File"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
