"""
Thin wrapper around the existing ML pipeline in src/.

This module intentionally contains NO preprocessing, vectorization, or
model logic. It only:
  1. Makes src/ importable from the FastAPI app.
  2. Loads the trained preprocessor + model once, at server startup.
  3. Forwards title/text pairs into the existing predict.py pipeline.

Do not reimplement anything here that already lives in src/predict.py.
"""

import sys
from pathlib import Path
from typing import Tuple

# --- Make the existing src/ package importable, without touching it ---
SRC_DIR = Path(__file__).resolve().parent.parent / "src"
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from predict import load_models, pred_input  # noqa: E402
from config import LABEL_MAP  # noqa: E402

_preprocessor = None
_model = None


def load_model() -> None:
    """
    Load the trained preprocessor + model into memory once.
    Called from the FastAPI lifespan/startup hook, never per-request.
    """
    global _preprocessor, _model
    _preprocessor, _model = load_models()


def is_loaded() -> bool:
    return _preprocessor is not None and _model is not None


def predict(title: str, text: str) -> Tuple[str, float]:
    """
    Run the existing prediction pipeline on a title/article pair.

    Returns (label, confidence) where label is the human-readable string
    from src/config.py's LABEL_MAP, and confidence is a percentage
    rounded to 2 decimal places.

    Raises:
        RuntimeError: if called before load_model() has run.
        ValueError: if both title and text are empty (bubbled up
            unchanged from src/predict.py's val_input()).
    """
    if not is_loaded():
        raise RuntimeError("Model is not loaded yet. Call load_model() at startup.")

    label_idx, confidence = pred_input(_preprocessor, _model, title, text)
    label = LABEL_MAP[label_idx]
    return label, round(float(confidence), 2)
