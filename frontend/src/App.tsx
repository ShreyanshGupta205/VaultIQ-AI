import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import FileManager from './pages/FileManager';
import AIOptimization from './pages/AIOptimization';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const token = localStorage.getItem('vaultiq_token');
    if (!token) return <Navigate to="/login" />;
    return <>{children}</>;
};

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={
                <ProtectedRoute>
                    <Layout />
                </ProtectedRoute>
            }>
                <Route index element={<Dashboard />} />
                <Route path="upload" element={<Upload />} />
                <Route path="files" element={<FileManager />} />
                <Route path="ai-optimization" element={<AIOptimization />} />
            </Route>
        </Routes>
    );
}

export default App;
