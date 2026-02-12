from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import analyze, score
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="SignalMesh AI Engine",
    description="Market Intelligence Analytics and Risk Scoring Engine",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure properly in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(analyze.router, prefix="/analyze", tags=["Analysis"])
app.include_router(score.router, prefix="/score", tags=["Scoring"])

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "SignalMesh AI Engine",
        "version": "1.0.0"
    }

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "SignalMesh AI Engine",
        "endpoints": {
            "health": "/health",
            "docs": "/docs",
            "analyze_anomalies": "POST /analyze/anomalies",
            "analyze_coordination": "POST /analyze/coordination",
            "analyze_correlations": "POST /analyze/correlations",
            "score_risk": "POST /score/risk",
            "explain": "GET /explain/{incident_id}",
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
