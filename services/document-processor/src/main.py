"""
Destiny Ireland — Document Processor Service
FastAPI + Google Document AI for OCR grade extraction
"""
import os
import json
import logging
from typing import Optional

from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
import httpx
import redis
from celery import Celery

from .extractor import DocumentExtractor
from .grade_normaliser import normalise_grade, detect_grade_system

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Destiny Ireland Document Processor", version="1.0.0")
extractor = DocumentExtractor()

# Celery for async processing
celery_app = Celery(
    "document_processor",
    broker=os.getenv("REDIS_URL", "redis://localhost:6379/0"),
    backend=os.getenv("REDIS_URL", "redis://localhost:6379/0"),
)

API_CALLBACK_URL = os.getenv("API_URL", "http://localhost:3001")
API_SECRET = os.getenv("API_SECRET", "")

class ProcessRequest(BaseModel):
    document_id: str
    user_id: str
    gcs_url: str
    doc_type: str  # '10th', '12th', 'ug_consolidated', 'english_test', etc.

class OcrResult(BaseModel):
    document_id: str
    extracted_score: Optional[float] = None
    extracted_grade: Optional[str] = None
    board_or_university: Optional[str] = None
    year_of_passing: Optional[int] = None
    raw_text: Optional[str] = None
    confidence: Optional[float] = None
    grade_type: Optional[str] = None
    error: Optional[str] = None


@app.get("/health")
async def health():
    return {"status": "ok", "service": "document-processor"}


@app.post("/process", response_model=OcrResult)
async def process_document(req: ProcessRequest, background_tasks: BackgroundTasks):
    """
    Trigger async OCR processing for a document.
    Returns immediately; result is POSTed back to API via webhook.
    """
    background_tasks.add_task(run_ocr_and_callback, req)
    return OcrResult(document_id=req.document_id)


async def run_ocr_and_callback(req: ProcessRequest):
    """Main OCR pipeline"""
    result = OcrResult(document_id=req.document_id)

    try:
        logger.info(f"Processing document {req.document_id} ({req.doc_type})")

        # 1. Download from GCS
        raw_bytes = await extractor.download_from_gcs(req.gcs_url)

        # 2. Run OCR via Google Document AI (primary) or Tesseract (fallback)
        ocr_data = await extractor.extract(raw_bytes, req.doc_type)
        result.raw_text = ocr_data.get("text", "")
        result.confidence = ocr_data.get("confidence")

        # 3. Extract grade-specific data based on doc_type
        if req.doc_type in ("10th", "12th", "ug_year1", "ug_year2", "ug_year3", "ug_consolidated", "pg"):
            grade_info = extractor.extract_indian_grades(result.raw_text, req.doc_type)
            if grade_info:
                result.board_or_university = grade_info.get("board")
                result.year_of_passing = grade_info.get("year")
                raw_score = grade_info.get("score")
                grade_system_str = grade_info.get("grade_system")

                if raw_score is not None:
                    grade_system = detect_grade_system(str(raw_score))
                    normalised = normalise_grade(float(raw_score), grade_system)
                    result.extracted_score = normalised.percentage  # store as %
                    result.extracted_grade = grade_info.get("grade_str", f"{raw_score}")
                    result.grade_type = grade_system

        elif req.doc_type == "english_test":
            english_info = extractor.extract_english_score(result.raw_text)
            if english_info:
                result.extracted_score = english_info.get("overall")
                result.extracted_grade = english_info.get("test_type", "IELTS")
                result.board_or_university = english_info.get("test_type")

        # 4. POST result back to API
        await callback_api(result)

    except Exception as e:
        logger.error(f"OCR error for document {req.document_id}: {e}")
        result.error = str(e)
        await callback_api(result)


async def callback_api(result: OcrResult):
    """POST OCR result back to the main API"""
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            await client.post(
                f"{API_CALLBACK_URL}/api/v1/webhooks/document-processor",
                json=result.model_dump(),
                headers={
                    "Authorization": f"Bearer {API_SECRET}",
                    "Content-Type": "application/json",
                }
            )
    except Exception as e:
        logger.error(f"Callback failed for document {result.document_id}: {e}")
