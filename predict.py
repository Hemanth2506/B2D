"""
model/predict.py
Predict the waste type for a single image using the trained model.

Usage:
    python predict.py path/to/image.jpg
"""

import sys
import os
import numpy as np
from PIL import Image
import tensorflow as tf

MODEL_PATH  = os.path.join(os.path.dirname(__file__), 'waste_model.h5')
CLASS_NAMES = ['Concrete', 'Steel', 'Timber']
IMG_SIZE    = (224, 224)


def preprocess(image_path: str) -> np.ndarray:
    """Load, resize, normalize, and batch an image for inference."""
    img = Image.open(image_path).convert('RGB')
    img = img.resize(IMG_SIZE, Image.LANCZOS)
    arr = np.array(img, dtype=np.float32)
    arr = tf.keras.applications.mobilenet_v2.preprocess_input(arr)
    return np.expand_dims(arr, axis=0)   # shape (1, 224, 224, 3)


def predict(image_path: str):
    """Run inference and print results."""
    if not os.path.exists(MODEL_PATH):
        print(f"❌ Model not found at {MODEL_PATH}. Train the model first.")
        sys.exit(1)

    if not os.path.exists(image_path):
        print(f"❌ Image not found: {image_path}")
        sys.exit(1)

    print(f"🔍 Loading model from {MODEL_PATH}...")
    model = tf.keras.models.load_model(MODEL_PATH)

    print(f"🖼️  Processing image: {image_path}")
    inp = preprocess(image_path)

    preds = model.predict(inp, verbose=0)[0]
    idx   = int(np.argmax(preds))
    label = CLASS_NAMES[idx]
    conf  = float(preds[idx])

    print("\n" + "=" * 40)
    print(f"  Predicted Waste Type : {label}")
    print(f"  Confidence           : {conf:.2%}")
    print("=" * 40)
    print("\n  All class probabilities:")
    for name, prob in zip(CLASS_NAMES, preds):
        bar = "█" * int(prob * 30)
        print(f"    {name:<10} {prob:.2%}  {bar}")


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python predict.py <image_path>")
        sys.exit(1)
    predict(sys.argv[1])
