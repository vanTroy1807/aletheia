from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    title: str = Field(default="", max_length=1000, description="News headline")
    text: str = Field(default="", max_length=200_000, description="Article body")


class PredictResponse(BaseModel):
    prediction: str
    confidence: float


class PredictUrlResponse(PredictResponse):
    extracted_title: str = ""
    extracted_preview: str = ""


class PredictUrlRequest(BaseModel):
    url: str = Field(max_length=2048, description="Article URL to scrape and analyze")
