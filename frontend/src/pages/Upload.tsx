import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle, XCircle, File } from 'lucide-react';
import api from '../lib/api';
import { formatBytes } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

export default function Upload() {
    const [dragActive, setDragActive] = useState(false);
    const [files, setFiles] = useState<File[]>([]);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            setFiles((prev) => [...prev, ...Array.from(e.dataTransfer.files)]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files.length > 0) {
            setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
        }
    };

    const removeFile = (indexToRemove: number) => {
        setFiles(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleUpload = async () => {
        if (files.length === 0) return;
        setUploading(true);
        setStatus('idle');
        setProgress(0);

        const formData = new FormData();
        files.forEach((f) => formData.append('files', f));

        try {
            await api.post('/files/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
                    setProgress(percentCompleted);
                }
            });
            setStatus('success');
            setMessage(`Successfully uploaded, encrypted, and analyzed ${files.length} file(s).`);
            setTimeout(() => navigate('/files'), 2000);
        } catch (err: any) {
            setStatus('error');
            setMessage(err.response?.data?.error || 'Failed to upload files');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <header>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent">Upload File</h1>
                <p className="text-slate-400 mt-1">Files are instantly encrypted with AES-256 and analyzed by AI.</p>
            </header>

            <div
                className={`relative border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-300 ${dragActive ? 'border-blue-500 bg-blue-500/5' : 'border-slate-700 hover:border-slate-600 bg-slate-900/30'
                    }`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    ref={inputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleChange}
                />

                {files.length === 0 ? (
                    <div className="flex flex-col items-center justify-center space-y-4 pointer-events-none">
                        <div className="p-4 bg-slate-800/50 rounded-full">
                            <UploadCloud className="w-10 h-10 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-lg font-medium text-slate-200">Drag and drop your files here</p>
                            <p className="text-sm text-slate-400 mt-1">or click to browse from your computer</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <h3 className="text-slate-300 font-medium text-left mb-4">{files.length} File(s) Selected</h3>
                        <div className="max-h-60 overflow-y-auto space-y-2 pr-2 text-left">
                            {files.map((f, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <File className="w-5 h-5 text-blue-400 shrink-0" />
                                        <div className="truncate">
                                            <p className="text-sm font-medium text-slate-200 truncate">{f.name}</p>
                                            <p className="text-xs text-slate-400 mt-0.5">{formatBytes(f.size)}</p>
                                        </div>
                                    </div>
                                    {!uploading && status !== 'success' && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                                            className="text-slate-500 hover:text-red-400 p-1.5 rounded-md hover:bg-slate-800 transition-colors shrink-0"
                                        >
                                            <XCircle className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Overlay invisible button to trigger input */}
                {files.length === 0 && (
                    <button
                        className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                        onClick={() => inputRef.current?.click()}
                    />
                )}
            </div>

            {files.length > 0 && (
                <div className="flex justify-end gap-3">
                    {!uploading && status !== 'success' && (
                        <button
                            onClick={() => setFiles([])}
                            className="px-6 py-3 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl font-medium transition-colors"
                        >
                            Clear All
                        </button>
                    )}
                    <button
                        onClick={handleUpload}
                        disabled={uploading || status === 'success'}
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {uploading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Encrypting... {progress}%
                            </>
                        ) : status === 'success' ? (
                            <>Uploaded <CheckCircle className="w-4 h-4 ml-1" /></>
                        ) : (
                            'Secure Upload'
                        )}
                    </button>
                </div>
            )}

            {status === 'success' && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 shrink-0" />
                    <p>{message}</p>
                </div>
            )}

            {status === 'error' && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex items-center gap-3">
                    <XCircle className="w-5 h-5 shrink-0" />
                    <p>{message}</p>
                </div>
            )}
        </div>
    );
}
