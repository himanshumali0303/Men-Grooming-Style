import os
import threading
from pathlib import Path

import numpy as np
from django.conf import settings
from PIL import Image, ImageOps, UnidentifiedImageError

DEFAULT_MODEL_PATH = (
    Path(settings.BASE_DIR) / "catalogue" / "data" / "face_landmarker.task"
)
MODEL_PATH = Path(
    os.getenv("FACE_LANDMARKER_MODEL", str(DEFAULT_MODEL_PATH))
)

_LANDMARKER = None
_LANDMARKER_LOCK = threading.Lock()


class FaceDetectionError(Exception):
    pass


class InvalidFaceImage(FaceDetectionError):
    pass


class MultipleFacesDetected(FaceDetectionError):
    pass


class FaceDetectionUnavailable(FaceDetectionError):
    pass


def _distance(first, second):
    return ((first[0] - second[0]) ** 2 + (first[1] - second[1]) ** 2) ** 0.5


def classify_landmarks(landmarks):
    if not landmarks or len(landmarks) < 468:
        return None

    points = [(landmark.x, landmark.y) for landmark in landmarks]
    face_length = _distance(points[10], points[152])
    cheek_width = _distance(points[234], points[454])
    jaw_width = _distance(points[172], points[397])
    forehead_width = _distance(points[127], points[356])

    if min(face_length, cheek_width, jaw_width, forehead_width) <= 0:
        return None

    length_ratio = face_length / cheek_width
    jaw_to_cheek_ratio = jaw_width / cheek_width
    forehead_to_cheek_ratio = forehead_width / cheek_width

    if length_ratio < 1.15 and jaw_to_cheek_ratio > 0.85:
        shape = "round"
    elif length_ratio > 1.45 and jaw_to_cheek_ratio < 0.78:
        shape = "heart"
    elif (
        1.2 <= length_ratio <= 1.55
        and 0.78 <= jaw_to_cheek_ratio <= 0.9
    ):
        shape = "oval"
    elif jaw_to_cheek_ratio > 0.9 and forehead_to_cheek_ratio > 0.88:
        shape = "square"
    elif length_ratio > 1.55:
        shape = "oblong"
    else:
        shape = "oval"

    return {
        "faceShape": shape,
        "metrics": {
            "lengthRatio": round(length_ratio, 4),
            "jawToCheekRatio": round(jaw_to_cheek_ratio, 4),
            "foreheadToCheekRatio": round(forehead_to_cheek_ratio, 4),
        },
    }


def _get_landmarker():
    global _LANDMARKER

    if _LANDMARKER is not None:
        return _LANDMARKER

    with _LANDMARKER_LOCK:
        if _LANDMARKER is not None:
            return _LANDMARKER

        try:
            import mediapipe as mp
            from mediapipe.tasks import python as mp_python
            from mediapipe.tasks.python import vision
        except ImportError as error:
            raise FaceDetectionUnavailable(
                "Face detection is not available on this server."
            ) from error

        if not MODEL_PATH.exists():
            raise FaceDetectionUnavailable("Face detection model is missing.")

        try:
            base_options = mp_python.BaseOptions(
                model_asset_path=str(MODEL_PATH)
            )
            options = vision.FaceLandmarkerOptions(
                base_options=base_options,
                running_mode=vision.RunningMode.IMAGE,
                num_faces=2,
                min_face_detection_confidence=0.5,
                min_face_presence_confidence=0.5,
                min_tracking_confidence=0.5,
            )
            _LANDMARKER = vision.FaceLandmarker.create_from_options(options)
        except Exception as error:
            raise FaceDetectionUnavailable(
                "Face detection model could not be initialized."
            ) from error

        return _LANDMARKER


def detect_face_shape(source):
    try:
        image = Image.open(source)
        image = ImageOps.exif_transpose(image).convert("RGB")
    except (UnidentifiedImageError, OSError, ValueError) as error:
        raise InvalidFaceImage("Upload a valid JPG, PNG, or WebP image.") from error

    image.thumbnail((1600, 1600))
    image_array = np.ascontiguousarray(np.asarray(image))

    try:
        import mediapipe as mp

        landmarker = _get_landmarker()
        mp_image = mp.Image(
            image_format=mp.ImageFormat.SRGB, data=image_array
        )
        result = landmarker.detect(mp_image)
    except FaceDetectionError:
        raise
    except Exception as error:
        raise FaceDetectionUnavailable("Face detection failed.") from error

    faces = result.face_landmarks or []
    if not faces:
        return None
    if len(faces) > 1:
        raise MultipleFacesDetected(
            "Multiple faces detected. Upload a photo with one face."
        )

    return classify_landmarks(faces[0])
