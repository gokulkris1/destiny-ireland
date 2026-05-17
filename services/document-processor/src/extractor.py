"""
Document extractor for Indian academic marksheets.
Supports: CBSE, ICSE, AP/Telangana boards, VTU, Anna University, Osmania, etc.
"""
import re
import io
import logging
from typing import Optional
from google.cloud import documentai_v1 as documentai
from google.cloud import storage
import os

logger = logging.getLogger(__name__)

# ─── Regex Patterns ─────────────────────────────────────────────────────────
PERCENTAGE_PATTERNS = [
    r'(?:total|aggregate|overall|grand total)[^\d]*(\d+\.?\d*)\s*(?:%|percent|out of\s*100)',
    r'(\d+\.?\d*)\s*%',
    r'percentage[:\s]+(\d+\.?\d*)',
    r'marks obtained[:\s]+(\d+\.?\d*)\s*/\s*100',
]

CGPA_PATTERNS = [
    r'cgpa[:\s]+(\d+\.?\d*)',
    r'cumulative\s+(?:grade\s+point\s+)?average[:\s]+(\d+\.?\d*)',
    r'sgpa[:\s]+(\d+\.?\d*)',  # will average multiple
    r'gpa[:\s]+(\d+\.?\d*)',
]

YEAR_PATTERNS = [
    r'(?:year|batch|passing year|exam year)[:\s]+(\d{4})',
    r'(?:19|20)(\d{2})\s*[-–]\s*(?:19|20)(\d{2})',
    r'\b(20[0-2]\d)\b',  # 2000-2029
]

BOARD_PATTERNS = [
    # Central boards
    r'(central board of secondary education|cbse)',
    r'(council for the indian school certificate examinations|cisce|icse)',
    # AP/Telangana
    r'(board of intermediate education.*andhra|bieap|bie.*andhra)',
    r'(board of intermediate education.*telangana|biet|bie.*telangana)',
    r'(andhra\s+pradesh\s+(?:state\s+)?board)',
    # Universities
    r'(jawaharlal nehru technological university|jntu)',
    r'(anna university)',
    r'(osmania university)',
    r'(vtu|visvesvaraya technological university)',
    r'(university of hyderabad)',
    r'(bits pilani)',
    # Generic
    r'(board of(?:\s+\w+){1,4}\s+examination)',
    r'(university of\s+\w+)',
    r'(\w+\s+university)',
]

IELTS_PATTERN = r'(?:overall|band score)[:\s]+(\d+\.?\d*)'
TOEFL_PATTERN = r'(?:total|score)[:\s]+(\d+)\s*(?:/\s*120)?'
PTE_PATTERN = r'(?:overall|pte|score)[:\s]+(\d+)\s*(?:/\s*90)?'


class DocumentExtractor:

    def __init__(self):
        self.gcs_client = storage.Client()
        self.docai_client = documentai.DocumentProcessorServiceClient()
        self.processor_name = (
            f"projects/{os.getenv('GCP_PROJECT_ID')}"
            f"/locations/{os.getenv('GOOGLE_DOCUMENT_AI_LOCATION', 'eu')}"
            f"/processors/{os.getenv('GOOGLE_DOCUMENT_AI_PROCESSOR_ID')}"
        )

    async def download_from_gcs(self, gcs_url: str) -> bytes:
        """Download file from GCS URL (gs://bucket/path)"""
        parts = gcs_url.replace("gs://", "").split("/", 1)
        bucket_name, blob_path = parts[0], parts[1]
        blob = self.gcs_client.bucket(bucket_name).blob(blob_path)
        return blob.download_as_bytes()

    async def extract(self, raw_bytes: bytes, doc_type: str) -> dict:
        """Run OCR using Google Document AI with Tesseract fallback"""
        try:
            return await self._docai_extract(raw_bytes, doc_type)
        except Exception as e:
            logger.warning(f"Document AI failed, falling back to Tesseract: {e}")
            return await self._tesseract_extract(raw_bytes)

    async def _docai_extract(self, raw_bytes: bytes, doc_type: str) -> dict:
        mime_type = self._detect_mime(raw_bytes)
        raw_doc = documentai.RawDocument(content=raw_bytes, mime_type=mime_type)
        request = documentai.ProcessRequest(name=self.processor_name, raw_document=raw_doc)
        result = self.docai_client.process_document(request=request)
        doc = result.document

        text = doc.text
        confidence = None
        if doc.pages:
            confidences = [
                block.layout.confidence
                for page in doc.pages
                for block in page.blocks
                if hasattr(block, 'layout') and hasattr(block.layout, 'confidence')
            ]
            if confidences:
                confidence = sum(confidences) / len(confidences)

        return {"text": text, "confidence": confidence, "source": "docai"}

    async def _tesseract_extract(self, raw_bytes: bytes) -> dict:
        """Fallback: Tesseract OCR"""
        import pytesseract
        from PIL import Image

        try:
            img = Image.open(io.BytesIO(raw_bytes))
            text = pytesseract.image_to_string(img, lang='eng')
            return {"text": text, "confidence": 0.7, "source": "tesseract"}
        except Exception:
            # Try PDF to image conversion
            try:
                import pypdf
                reader = pypdf.PdfReader(io.BytesIO(raw_bytes))
                all_text = "\n".join(page.extract_text() for page in reader.pages)
                return {"text": all_text, "confidence": 0.6, "source": "pypdf"}
            except Exception as e:
                return {"text": "", "confidence": 0.0, "source": "failed", "error": str(e)}

    def extract_indian_grades(self, text: str, doc_type: str) -> Optional[dict]:
        """Extract grade information from Indian academic documents"""
        if not text:
            return None

        text_lower = text.lower()
        result = {}

        # Board/University
        for pattern in BOARD_PATTERNS:
            match = re.search(pattern, text_lower)
            if match:
                result['board'] = match.group(1).title()
                break

        # Year
        for pattern in YEAR_PATTERNS:
            match = re.search(pattern, text_lower)
            if match:
                year_str = match.group(1) if '20' in match.group(1)[:2] else '20' + match.group(1)
                year = int(year_str)
                if 2000 <= year <= 2030:
                    result['year'] = year
                    break

        # Grade — try percentage first, then CGPA
        for pattern in PERCENTAGE_PATTERNS:
            match = re.search(pattern, text_lower)
            if match:
                score = float(match.group(1))
                if 0 <= score <= 100:
                    result['score'] = score
                    result['grade_system'] = 'percentage'
                    result['grade_str'] = f"{score:.1f}%"
                    return result

        for pattern in CGPA_PATTERNS:
            matches = re.findall(pattern, text_lower)
            if matches:
                scores = [float(m) for m in matches if 0 <= float(m) <= 10]
                if scores:
                    avg = sum(scores) / len(scores)
                    result['score'] = avg
                    result['grade_system'] = 'cgpa_10' if avg > 4 else 'cgpa_4'
                    result['grade_str'] = f"{avg:.2f} CGPA"
                    return result

        return result if result else None

    def extract_english_score(self, text: str) -> Optional[dict]:
        """Extract IELTS/TOEFL/PTE scores"""
        if not text:
            return None

        text_lower = text.lower()

        if 'ielts' in text_lower:
            match = re.search(IELTS_PATTERN, text_lower)
            if match:
                return {"test_type": "IELTS", "overall": float(match.group(1))}

        if 'toefl' in text_lower:
            match = re.search(TOEFL_PATTERN, text_lower)
            if match:
                return {"test_type": "TOEFL", "overall": float(match.group(1))}

        if 'pte' in text_lower:
            match = re.search(PTE_PATTERN, text_lower)
            if match:
                return {"test_type": "PTE", "overall": float(match.group(1))}

        if 'duolingo' in text_lower:
            match = re.search(r'score[:\s]+(\d+)', text_lower)
            if match:
                return {"test_type": "Duolingo", "overall": float(match.group(1))}

        return None

    def _detect_mime(self, raw_bytes: bytes) -> str:
        if raw_bytes[:4] == b'%PDF':
            return 'application/pdf'
        if raw_bytes[:2] == b'\xff\xd8':
            return 'image/jpeg'
        if raw_bytes[:8] == b'\x89PNG\r\n\x1a\n':
            return 'image/png'
        return 'application/octet-stream'
