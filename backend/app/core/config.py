
from pathlib import Path

# Project root directory
BASE_DIR = Path(__file__).resolve().parents[3]

# ML model location
MODEL_PATH = BASE_DIR / "ml" / "models" / "fer2013_rbf_svm.joblib"

# Application settings
APP_NAME = "Aaina AI API"
APP_VERSION = "1.0.0"

# Emotion labels
EMOTION_LABELS = {
    0: "Angry",
    1: "Disgust",
    2: "Fear",
    3: "Happy",
    4: "Sad",
    5: "Surprise",
    6: "Neutral"
}
