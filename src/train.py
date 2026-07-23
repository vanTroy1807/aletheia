import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import SGDClassifier
from sklearn.calibration import CalibratedClassifierCV
from sklearn.model_selection import train_test_split
from config import (
    PROCESSED_DATA,
    MODEL_PATH,
    PREPROCESSOR_PATH,
    RANDOM_STATE,
    TEST_SIZE,
)

nw = pd.read_csv(PROCESSED_DATA)

X = nw[["title", "text"]]
y = nw["label"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y)

preprocessor = ColumnTransformer(
    transformers=[
        (
            "title_tfidf",
            TfidfVectorizer(
                stop_words="english",
                max_features=5000,
                ngram_range=(1, 2)
            ),
            "title",
        ),
        (
            "text_tfidf",
            TfidfVectorizer(
                stop_words="english",
                max_features=26000,
                ngram_range=(1, 2)
            ),
            "text",
        ),
    ]
)

X_train = preprocessor.fit_transform(X_train)
# X_test = preprocessor.transform(X_test)

base_model = SGDClassifier(
    loss="hinge",
    penalty=None,
    learning_rate="pa1",
    eta0=1.0,
    max_iter=1000,
    random_state=RANDOM_STATE,
)
main_model = CalibratedClassifierCV(
    estimator=base_model,
    method="sigmoid",
    cv=5,
)
main_model.fit(X_train, y_train)

joblib.dump(preprocessor, PREPROCESSOR_PATH)
joblib.dump(main_model, MODEL_PATH)


