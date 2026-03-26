"""
ShineAI Backend API — FastAPI Application Entry Point.

Initialises logging, CORS, and includes all route modules according to 
the clean industry architecture.
"""

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config.settings import get_settings
from logger.logging_config import setup_logging
from enums.message_enum import MessageEnum

# ── Bootstrap logging ──────────────────────────────────────────
setup_logging()
logger = logging.getLogger(__name__)

# ── Settings ──────────────────────────────────────────────────
settings = get_settings()

# ── FastAPI app ───────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────
origins = [o.strip() for o in settings.CORS_ORIGINS.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static Files ──────────────────────────────────────────────
app.mount("/static", StaticFiles(directory="static"), name="static")

# ── Include routers ──────────────────────────────────────────
# Note: Routers will be imported here after they are refactored
from routes.auth_routes import router as auth_router
from routes.category_routes import router as category_router
from routes.prediction_routes import router as prediction_router
from routes.jewellery_routes import router as jewellery_router

app.include_router(auth_router)
app.include_router(category_router)
app.include_router(prediction_router)
app.include_router(jewellery_router)

# ── Health check ─────────────────────────────────────────────
@app.get("/health", tags=["Health"])
def health_check():
    """Simple health-check endpoint."""
    return {"status": "ok", "message": "Backend is running smoothly"}

# ── Startup event ────────────────────────────────────────────
@app.on_event("startup")
async def on_startup():
    logger.info("🚀 %s started successfully", settings.APP_NAME)

# ── Run with uvicorn ─────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
