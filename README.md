# Aletheia

> **A FastAPI-powered machine learning web application for fake news detection using TF-IDF, a calibrated linear classifier, and automatic article extraction.**

Aletheia is an end-to-end machine learning project that classifies news articles as **Probably Real News** or **Probably Fake News**. It supports both manually pasted news articles and live article URLs through automatic content extraction, providing users with a prediction and a calibrated confidence score through a modern web interface.

The project was built to demonstrate a complete ML application lifecycle—from data preprocessing and model training to backend integration and deployment-ready web serving.

---

## Features

* Machine learning-based fake news detection
* Predict from:

  * Article title and body
  * News article URL
* Automatic article extraction using **Trafilatura**
* Confidence estimation using a calibrated classifier
* FastAPI backend
* Modern responsive dark-themed interface
* Prediction history stored locally in the browser
* Input validation and graceful error handling
* Clean separation between the ML pipeline and the web application

---

## Tech Stack

### Machine Learning

* Python
* scikit-learn
* TF-IDF Vectorization
* ColumnTransformer
* SGDClassifier
* CalibratedClassifierCV

### Backend

* FastAPI
* Uvicorn
* Pydantic

### Frontend

* HTML5
* CSS3
* JavaScript

### Article Extraction

* Trafilatura

---

## Project Structure

```text
aletheia/
│
├── app/                 # FastAPI web application
│   ├── main.py
│   ├── predictor.py
│   ├── scraper.py
│   ├── models.py
│   ├── templates/
│   └── static/
│
├── src/                 # Machine Learning pipeline
│   ├── preprocess.py
│   ├── train.py
│   ├── evaluate.py
│   ├── predict.py
│   └── config.py
│
├── models/
│   ├── model.pkl
│   └── preprocessor.pkl
│
├── data/
│
├── notebooks/
│
└── requirements.txt
```

---

## Architecture

```text
Browser
    │
    ▼
FastAPI
    │
    ├─────────────┐
    ▼             ▼
Predictor      Scraper
    │             │
    ▼             ▼
ML Pipeline   Trafilatura
    │
    ▼
TF-IDF Vectorization
    │
    ▼
Calibrated SGD Classifier
    │
    ▼
Prediction + Confidence
```

The machine learning pipeline (`src/`) is intentionally isolated from the web application (`app/`). The FastAPI layer simply acts as an interface that validates requests, extracts article content when necessary, and forwards cleaned text to the existing prediction pipeline.

---

## Machine Learning Pipeline

The classifier follows the pipeline below:

```
Raw Article
      │
      ▼
Text Cleaning
      │
      ▼
TF-IDF Vectorization
      │
      ▼
ColumnTransformer
      │
      ▼
Calibrated SGDClassifier
      │
      ▼
Prediction
```

### Model Performance

Evaluation on the held-out test set:

| Metric    |      Score |
| --------- | ---------: |
| Accuracy  | **97.57%** |
| Precision | **97.31%** |
| Recall    | **97.90%** |
| F1 Score  | **97.60%** |

---

## Installation

Clone the repository

```bash
git clone https://github.com/<your-username>/aletheia.git
cd aletheia
```

Create a virtual environment

```bash
python -m venv .venv
```

Activate it

### Linux / macOS

```bash
source .venv/bin/activate
```

### Windows

```powershell
.venv\Scripts\activate
```

Install dependencies

```bash
pip install -r requirements.txt
```

---

## Running the Application

Start the FastAPI server

```bash
uvicorn app.main:app --reload
```

Open your browser at

```
http://127.0.0.1:8000
```

Interactive API documentation is available at

```
http://127.0.0.1:8000/docs
```

---

## API Endpoints

### Predict from Article

```
POST /predict
```

Input

```json
{
    "title": "...",
    "text": "..."
}
```

---

### Predict from URL

```
POST /predict-url
```

Input

```json
{
    "url": "https://example.com/article"
}
```

---

## Limitations

This project is intended as a machine learning text classification system rather than a fact-checking platform.

Some important limitations include:

* Predictions are based on linguistic patterns learned from the training data.
* The model does **not** verify claims against trusted sources.
* Performance may degrade on articles that differ significantly from the training distribution.
* Some websites may restrict automated article extraction, preventing URL-based prediction.

---

## Future Improvements

Potential future enhancements include:

* Transformer-based models (BERT, RoBERTa, DeBERTa)
* Retrieval-Augmented Generation (RAG) for evidence-backed verification
* Explainable AI (highlight influential words or phrases)
* User authentication and prediction history sync
* Docker support and cloud deployment
* Continuous retraining with newer datasets

---

## License

This project is licensed under the **MIT License**.

See the `LICENSE` file for details.

---

## Acknowledgements

* **WELFake Dataset** for providing the training data.
* **FastAPI** for the web framework.
* **scikit-learn** for the machine learning ecosystem.
* **Trafilatura** for article extraction.
