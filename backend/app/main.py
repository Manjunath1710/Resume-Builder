"""FastAPI application: JSON in, downloadable file out."""
import logging
import os
import re

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from .docx_export import render_docx
from .document import build_document, render_text
from .pdf_export import render_pdf
from .schemas import ExportFormat, ExportRequest
from .templates import TEMPLATES, list_templates

logger = logging.getLogger("resume_builder")

# Comma-separated origins, e.g. "https://my-site.vercel.app,http://localhost:5173".
# Only needed when the frontend is hosted separately from the API. The Vite dev proxy avoids CORS.
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]

app = FastAPI(title="Resume Builder API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
    expose_headers=["Content-Disposition"],
)

MEDIA_TYPES = {
    ExportFormat.pdf: "application/pdf",
    ExportFormat.docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ExportFormat.txt: "text/plain; charset=utf-8",
}


def _safe_name(name: str) -> str:
    slug = re.sub(r"[^A-Za-z0-9]+", "_", name).strip("_")
    return slug or "resume"


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/templates")
def templates() -> dict[str, list[dict[str, str]]]:
    return {"templates": list_templates()}


@app.post("/api/export/{fmt}")
def export(fmt: ExportFormat, payload: ExportRequest) -> Response:
    template = TEMPLATES[payload.template]
    try:
        if fmt is ExportFormat.pdf:
            content = render_pdf(payload.resume, template)
        elif fmt is ExportFormat.docx:
            content = render_docx(payload.resume, template)
        else:
            content = render_text(build_document(payload.resume)).encode("utf-8")
    except Exception:
        logger.exception("Export failed for format %s", fmt.value)
        raise HTTPException(status_code=500, detail="Could not generate the file. Please try again.")

    filename = f"{_safe_name(payload.resume.personal.full_name)}_resume.{fmt.value}"
    return Response(
        content=content,
        media_type=MEDIA_TYPES[fmt],
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
