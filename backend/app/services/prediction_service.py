
import numpy as np
import joblib

from skimage.feature import hog

from app.core.config import (
    MODEL_PATH,
    EMOTION_LABELS
)


class PredictionService:

    def __init__(self):

        self.model = None

    def load_model(self):

        if MODEL_PATH.exists():

            self.model = joblib.load(MODEL_PATH)

            print("Aaina AI model loaded successfully!")

        else:

            print("Model not found. Prediction unavailable.")

    def predict(self, face):

        if self.model is None:
            raise RuntimeError("ML model is not loaded.")

        features = hog(
            face,
            orientations=9,
            pixels_per_cell=(8, 8),
            cells_per_block=(2, 2),
            block_norm="L2-Hys",
            feature_vector=True
        )

        features = np.array(
            [features],
            dtype=np.float32
        )

        probabilities = self.model.predict_proba(features)[0]

        predicted_index = int(np.argmax(probabilities))

        emotion = EMOTION_LABELS[predicted_index]

        return {
            "emotion": emotion,
            "confidence": float(probabilities[predicted_index]),
            "probabilities": {
                EMOTION_LABELS[i]: float(probabilities[i])
                for i in range(len(probabilities))
            }
        }
