from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import magic
import os

app = FastAPI(title="VaultIQ AI Service")

# Allow CORS for backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    filename: str
    mimetype: str
    size: int

def categorize_file(mimetype: str, filename: str) -> str:
    if mimetype.startswith("image/"):
        return "Images"
    elif mimetype.startswith("video/"):
        return "Videos"
    elif "pdf" in mimetype or "word" in mimetype or "text" in mimetype or "msword" in mimetype:
        return "Documents"
    return "Others"

def generate_tags(filename: str, category: str) -> list[str]:
    tags = [category.lower()]
    name_lower = filename.lower()
    
    # Mock AI tag generation based on keywords
    if "invoice" in name_lower or "receipt" in name_lower:
        tags.extend(["financial", "sensitive"])
    if "password" in name_lower or "secret" in name_lower or "key" in name_lower:
        tags.extend(["security", "sensitive", "critical"])
    if "tax" in name_lower:
        tags.extend(["taxes", "official", "sensitive"])
    if "vacation" in name_lower or "holiday" in name_lower:
        tags.extend(["personal", "leisure"])
        
    return list(set(tags))

@app.post("/analyze")
async def analyze_file(request: AnalyzeRequest):
    try:
        category = categorize_file(request.mimetype, request.filename)
        tags = generate_tags(request.filename, category)
        
        is_sensitive = "sensitive" in tags
        
        return {
            "status": "success",
            "filename": request.filename,
            "category": category,
            "tags": tags,
            "is_sensitive": is_sensitive
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
