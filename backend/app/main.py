
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.prediction import router as prediction_router
from app.core.config import APP_NAME, APP_VERSION

from app.api.routes.auth import router as auth_router



@asynccontextmanager
async def lifespan(app: FastAPI):

    print("Starting Aaina AI backend...")

    yield

    print("Shutting down Aaina AI backend...")


app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description="Facial Expression Recognition using HOG and RBF SVM",
    lifespan=lifespan
)



# Allow React frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["Authentication"]
)

app.include_router(
    prediction_router,
    prefix="/api",
    tags=["Prediction"]
)


@app.get("/")
def home():

    return {
        "message": "Welcome to Aaina AI",
        "status": "running"
    }


@app.get("/health")
def health():

    return {
        "status": "healthy"
    }
