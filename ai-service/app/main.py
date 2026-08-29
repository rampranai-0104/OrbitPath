from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.api.chat import router as chat_router

# Load environment variables from .env file
load_dotenv()

app = FastAPI(
    title="OrbitPath AI Service",
    description="Independent AI Service for the OrbitPath platform providing student and coordinator AI guidance.",
    version="1.0.0",
)

# CORS Middleware setup to allow communication with frontend and backend services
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


import os

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)

