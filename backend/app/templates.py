"""Template definitions shared by the PDF and DOCX exporters.

The frontend keeps a matching set of looks for the live preview. Keep the ids
in sync with the Literal in schemas.ExportRequest.
"""
from dataclasses import dataclass


@dataclass(frozen=True)
class Template:
    id: str
    name: str
    description: str
    pdf_font: str  # ReportLab built-in font name
    pdf_bold_font: str
    docx_font: str  # Font name Word will use
    accent: str  # Hex colour for section headings and rules
    centered_header: bool
    heading_rule: str  # "single" (black rule), "accent" (coloured rule), or "none"
    body_size: float = 10.5


TEMPLATES: dict[str, Template] = {
    t.id: t
    for t in (
        Template(
            id="classic",
            name="Classic",
            description="Traditional serif type with a centred header and plain rules.",
            pdf_font="Times-Roman",
            pdf_bold_font="Times-Bold",
            docx_font="Times New Roman",
            accent="#000000",
            centered_header=True,
            heading_rule="single",
        ),
        Template(
            id="modern",
            name="Modern",
            description="Clean sans-serif with a blue accent on section headings.",
            pdf_font="Helvetica",
            pdf_bold_font="Helvetica-Bold",
            docx_font="Calibri",
            accent="#1D4ED8",
            centered_header=False,
            heading_rule="accent",
        ),
        Template(
            id="minimal",
            name="Minimal",
            description="Compact, text-first layout that usually fits on one page.",
            pdf_font="Helvetica",
            pdf_bold_font="Helvetica-Bold",
            docx_font="Arial",
            accent="#111827",
            centered_header=False,
            heading_rule="none",
            body_size=9.5,
        ),
    )
}


def list_templates() -> list[dict[str, str]]:
    return [{"id": t.id, "name": t.name, "description": t.description} for t in TEMPLATES.values()]
