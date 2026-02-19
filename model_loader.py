"""
model_loader.py
Loads the saved TensorFlow/Keras waste classification model and
provides a predict_waste() function used by the API.

If waste_model.h5 is not found, falls back to a mock prediction
so the API remains functional for development/demo purposes.
"""

import os
import io
import logging
import random
import numpy as np
from PIL import Image

logger = logging.getLogger(__name__)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "waste_model.h5")
CLASS_NAMES = ["Concrete", "Steel", "Timber"]
IMG_SIZE = (224, 224)


def load_model():
    """
    Load the Keras model from disk.
    Returns the model object, or None if not found.
    """
    if not os.path.exists(MODEL_PATH):
        logger.warning(f"Model file not found at {MODEL_PATH}. Using mock predictions.")
        return None

    try:
        import tensorflow as tf
        model = tf.keras.models.load_model(MODEL_PATH)
        logger.info(f"Model loaded from {MODEL_PATH}")
        return model
    except Exception as e:
        logger.error(f"Failed to load model: {e}")
        return None


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Preprocess raw image bytes into a model-ready numpy array.
    - Resize to 224x224 (MobileNetV2 input)
    - Normalize pixel values to [-1, 1] per MobileNetV2 convention
    - Add batch dimension
    """
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image = image.resize(IMG_SIZE, Image.LANCZOS)
    arr = np.array(image, dtype=np.float32)
    # MobileNetV2 preprocessing: scale to [-1, 1]
    arr = (arr / 127.5) - 1.0
    arr = np.expand_dims(arr, axis=0)   # shape: (1, 224, 224, 3)
    return arr


def predict_waste(model, image_bytes: bytes):
    """
    Run inference on the image bytes.

    Returns:
        tuple: (waste_type: str, confidence: float)
    """
    if model is None:
        # Mock prediction for development when model is not available
        logger.warning("Using mock prediction (no model loaded).")
        waste_type = random.choice(CLASS_NAMES)
        confidence = round(random.uniform(0.72, 0.98), 4)
        return waste_type, confidence

    preprocessed = preprocess_image(image_bytes)
    predictions = model.predict(preprocessed, verbose=0)  # shape: (1, 3)
    predicted_idx = int(np.argmax(predictions[0]))
    confidence = float(predictions[0][predicted_idx])
    waste_type = CLASS_NAMES[predicted_idx]
    return waste_type, confidence
