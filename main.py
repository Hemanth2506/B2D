"""
WasteWise AI - FastAPI Backend
POST /classify endpoint for construction waste classification.
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import io
import logging

from model_loader import load_model, predict_waste

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="WasteWise AI API",
    description="AI-powered construction waste classification system",
    version="1.0.0"
)

# CORS — allow all origins in development; restrict in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Recycler database per waste type
RECYCLERS_DB = {
    "Concrete": [
        {"name": "Green Concrete Recycling", "distance": "2.5 km", "cost": "$12/ton"},
        {"name": "City Reclaim Yards",        "distance": "3.8 km", "cost": "$10/ton"},
        {"name": "Urban Build Waste Co.",     "distance": "5.1 km", "cost": "$15/ton"},
    ],
    "Steel": [
        {"name": "Urban Steel Recyclers",  "distance": "4.1 km", "cost": "$10/ton"},
        {"name": "MetalLoop Industries",   "distance": "6.3 km", "cost": "$9/ton"},
        {"name": "SteelBridge Scrap",      "distance": "7.0 km", "cost": "$11/ton"},
    ],
    "Timber": [
        {"name": "TimberCycle Ltd.",      "distance": "3.3 km", "cost": "$8/ton"},
        {"name": "WoodWise Reclaim",      "distance": "5.5 km", "cost": "$7/ton"},
        {"name": "ForestBack Recyclers",  "distance": "8.2 km", "cost": "$9/ton"},
    ],
}

# Load model at startup
model = None

@app.on_event("startup")
async def startup_event():
    global model
    model = load_model()
    logger.info("Model loaded successfully." if model else "No model found — using mock predictions.")


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": model is not None}


@app.post("/classify")
async def classify(file: UploadFile = File(...)):
    """
    Accept an image upload, run AI classification, and return:
    - waste_type: Concrete | Steel | Timber
    - confidence: float 0-1
    - recyclers: list of nearby recycler objects
    """
    # Validate content type
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are accepted.")

    try:
        image_bytes = await file.read()
        if len(image_bytes) == 0:
            raise HTTPException(status_code=400, detail="Empty file received.")

        waste_type, confidence = predict_waste(model, image_bytes)
        recyclers = RECYCLERS_DB.get(waste_type, [])

        logger.info(f"Classified: {waste_type} ({confidence:.2%}) — file: {file.filename}")

        return JSONResponse(content={
            "waste_type": waste_type,
            "confidence": round(confidence, 4),
            "recyclers": recyclers
        })

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Classification error: {e}")
        raise HTTPException(status_code=500, detail=f"Classification failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
