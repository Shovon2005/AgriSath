"""
Backward-compatibility root bridge for model training script.
Delegates to backend.train_model (Stage 4 & Stage 5 multi-module training).
"""

import sys
from pathlib import Path

_BACKEND_DIR = Path(__file__).resolve().parent / "backend"
if str(_BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(_BACKEND_DIR))

from backend.train_model import train_and_evaluate  # noqa: E402, F401

if __name__ == "__main__":
    train_and_evaluate()
