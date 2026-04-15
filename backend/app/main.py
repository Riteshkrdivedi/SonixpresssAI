import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.analyze import router as analyze_router
from app.api.compress import router as compress_router
from app.api.denoise import router as denoise_router
from app.api.optimize import router as optimize_router

load_dotenv()

app = FastAPI(title="WavePress API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(compress_router, prefix="/api", tags=["compress"])
app.include_router(optimize_router, prefix="/api", tags=["optimize"])
app.include_router(analyze_router, prefix="/api", tags=["analyze"])
app.include_router(denoise_router, prefix="/api", tags=["denoise"])


@app.get("/health")
def health() -> dict[str, str]:
    return {
        "status": "ok",
        "environment": os.getenv("ENVIRONMENT", "development"),
    }
