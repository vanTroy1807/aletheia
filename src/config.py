from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

RAW_DATA = ROOT / "data/raw/WELFake_Dataset.csv"
PROCESSED_DATA = ROOT / "data/processed/WELFake_processed.csv"

MODEL_PATH = ROOT / "models/model.pkl"
PREPROCESSOR_PATH = ROOT / "models/preprocessor.pkl"

RANDOM_STATE = 42
TEST_SIZE = 0.2

LABEL_MAP = {
    0: "Probably Real News",
    1: "Probably Fake News",
}
