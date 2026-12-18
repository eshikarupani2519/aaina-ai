
from fastapi import APIRouter, UploadFile, File, HTTPException
import numpy as np
import cv2

from app.services.face_service import FaceService

router = APIRouter()

face_service = FaceService()


@router.post("/predict")
async def predict_expression(
    file: UploadFile = File(...)
):

    # Validate image type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image."
        )

    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    image_array = np.frombuffer(
        contents,
        dtype=np.uint8
    )

    image = cv2.imdecode(
        image_array,
        cv2.IMREAD_COLOR
    )

    if image is None:
        raise HTTPException(
            status_code=400,
            detail="Unable to read uploaded image."
        )

    face = face_service.detect_face(image)

    if face is None:
        raise HTTPException(
            status_code=404,
            detail="No face detected."
        )

    # Prediction will be connected after model training.
    return {
        "success": True,
        "message": "Face detected and preprocessed successfully.",
        "face_size": list(face.shape)
    }
