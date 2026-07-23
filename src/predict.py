from config import (
    MODEL_PATH,
    PREPROCESSOR_PATH,
    LABEL_MAP
)
import joblib
import pandas as pd
from preprocess import clean_text

def val_input(title, text):
    title = (title or "").strip()
    text = (text or "").strip()
    title = clean_text(title)
    text = clean_text(text)
    if not title and not text:
        raise ValueError("Please provide either a title or article text.")

    return title, text


def load_models():
    preprocessor = joblib.load(PREPROCESSOR_PATH)
    main_model = joblib.load(MODEL_PATH)

    return preprocessor, main_model


def pred_input(preprocessor, main_model, title, text):
    title, text = val_input(title, text)
    sample = pd.DataFrame({"title":[title], "text":[text]})

    sample = preprocessor.transform(sample)
    probs = main_model.predict_proba(sample)[0]
    pred = main_model.predict(sample)[0]
    confidence = probs[pred] * 100

    return pred, confidence

def main():
    preprocessor, main_model = load_models()
    title = input("Enter title: ")
    text = input("Enter article: ")

    pred, confidence = pred_input(preprocessor, main_model, title, text)

    if pred == 0:
        print(f"\nReal News")
    else:
        print(f"\nFake News")
    print(f"Confidence: {confidence:.3f}")

if __name__ == "__main__":
    main()
