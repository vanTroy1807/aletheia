from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
)
import pandas as pd
from sklearn.model_selection import train_test_split
from config import (
    PROCESSED_DATA,
    MODEL_PATH,
    PREPROCESSOR_PATH,
    RANDOM_STATE,
    TEST_SIZE,
)
import joblib

def load_data():
    nw = pd.read_csv(PROCESSED_DATA)
    X = nw[["title", "text"]]
    y = nw["label"]
    _, X_test, _, y_test = train_test_split(X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y)
    return X_test, y_test


def eval_model(main_model, X_test, y_test):
    pred = main_model.predict(X_test)
    print(f"Accuracy : {accuracy_score(y_test, pred):.4f}")
    print(f"Precision: {precision_score(y_test, pred):.4f}")
    print(f"Recall   : {recall_score(y_test, pred):.4f}")
    print(f"F1 Score : {f1_score(y_test, pred):.4f}")
    print(classification_report(y_test, pred))
    print(confusion_matrix(y_test, pred))

def main():
    X_test, y_test = load_data()

    preprocessor = joblib.load(PREPROCESSOR_PATH)
    main_model = joblib.load(MODEL_PATH)
    X_test = preprocessor.transform(X_test)

    eval_model(main_model, X_test, y_test)

if __name__ == "__main__":
    main()


