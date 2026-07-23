from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app import predictor, scraper
from app.models import PredictRequest, PredictResponse, PredictUrlRequest, PredictUrlResponse

BASE_DIR = Path(__file__).resolve().parent


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load the model once, at server startup, and keep it in memory.
    predictor.load_model()
    yield


app = FastAPI(title="Aletheia", lifespan=lifespan)

app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
templates = Jinja2Templates(directory=BASE_DIR / "templates")


@app.get("/", response_class=HTMLResponse)
async def index(request: Request):
    return templates.TemplateResponse(request, "index.html")


@app.post("/predict", response_model=PredictResponse)
async def predict(payload: PredictRequest):
    try:
        label, confidence = predictor.predict(payload.title, payload.text)
    except ValueError as exc:
        # Both title and text were empty -- a client input error, not a server error.
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return PredictResponse(prediction=label, confidence=confidence)


@app.post("/predict-url", response_model=PredictUrlResponse)
async def predict_url(payload: PredictUrlRequest):
    try:
        title, text = scraper.extract_article(payload.url)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except ConnectionError as exc:
        raise HTTPException(
            status_code=502,
            detail="Could not fetch the provided URL. Please check it and try again.",
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail="An unexpected error occurred while processing the URL."
        ) from exc

    try:
        label, confidence = predictor.predict(title, text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return PredictUrlResponse(
        prediction=label,
        confidence=confidence,
        extracted_title=title,
        extracted_preview=text[:300],
    )
