import os
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.utils.logger import logger
from app.api.chat import router as chat_router

# Robust .env loading targeting ai-service/.env
BASE_DIR = Path(__file__).resolve().parent.parent
env_file = BASE_DIR / ".env"
if env_file.exists():
    env_loaded = load_dotenv(dotenv_path=env_file, override=True)
else:
    env_loaded = load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup Diagnostic Logging
    api_key_present = bool(os.getenv("GROQ_API_KEY", "").strip())
    model_name = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile").strip()

    logger.info("==================================================")
    logger.info("🚀 OrbitPath AI Service Startup Diagnostics")
    logger.info(f"📁 .env path checked: {env_file}")
    logger.info(f"📄 .env loaded successfully: {env_loaded and env_file.exists()}")
    logger.info(f"🔑 GROQ_API_KEY configured: {api_key_present}")
    logger.info(f"🤖 Selected GROQ_MODEL: {model_name}")
    logger.info("==================================================")
    yield


app = FastAPI(
    title="OrbitPath AI Service",
    description="Independent AI Service for the OrbitPath platform providing student and coordinator AI guidance.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(chat_router, prefix="/api/chat")


@app.get("/")
async def root():
    """
    Root endpoint to verify the AI service status.
    """
    return {
        "message": "Orbit Guide AI Service Running"
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)
