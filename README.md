# VaultIQ AI - Smart AI Backup & Storage System

VaultIQ AI is a secure cloud-based backup system that uses AI to analyze files, detect duplicates, and optimize storage.

## Project Structure

- `frontend/`: React & Vite application (Tailwind CSS, Lucide Icons)
- `backend/`: Node.js & Express API (MongoDB, Multer, Crypto AES-256)
- `ai-service/`: Python FastAPI microservice (File metadata categorization & mock AI tagging)

## Prerequisites

1. **Node.js** (v18+)
2. **Python** (3.9+)
3. **MongoDB** (Running locally on default port 27017)

## Instructions to Run Locally

### 1. Start AI Microservice (Terminal 1)
```bash
cd ai-service
# Activate virtual environment if not already activated
# Windows: .\venv\Scripts\activate
# Mac/Linux: source venv/bin/activate
uvicorn main:app --reload --port 8000
```

### 2. Start Backend (Terminal 2)
```bash
cd backend
npm install
npm run dev
# Server will run on http://localhost:5000
```
Note: Ensure MongoDB is running locally.

### 3. Start Frontend (Terminal 3)
```bash
cd frontend
npm install
npm run dev
# App will run on http://localhost:5173
```

## Features Implemented
- **AES-256 File Encryption:** All uploaded files are encrypted before saving.
- **SHA-256 Hash Matching:** Real-time duplicate file detection.
- **AI Categorization:** Files are tagged and categorized automatically by the Python service.
- **JWT Authentication:** Secure login and registration.
- **Futuristic UI:** Modern dashboard with animations and storage statistics.
