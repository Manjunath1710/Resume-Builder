"""PDF export with ReportLab (replaces pdf_generator.py).

Uses one text column, standard fonts, and no images or layout tables, so the
text stays selectable and readable by ATS software.
"""
from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate

from .document import ResumeDocument, Section, build_document
from .schemas import ResumeData
from .templates import Template


def _markup(text: str) -> str:
    # Paragraph() parses a small XML dialect. Escape user text, or "R&D" becomes
    # "R&D;" and "<Dashboard>" silently disappears.
    return escape(text).replace("\n", "<br/>")


def _styles(t: Template) -> dict[str, ParagraphStyle]:
    align = TA_CENTER if t.centered_header else TA_LEFT
    size = t.body_size
    body = ParagraphStyle(
        "body", fontName=t.pdf_font, fontSize=size, leading=size * 1.35, spaceAfter=2, alignment=TA_LEFT
    )
    return {
        "name": ParagraphStyle(
            "name", fontName=t.pdf_bold_font, fontSize=size + 9, leading=size + 12, alignment=align, spaceAfter=2
        ),
        "headline": ParagraphStyle("headline", parent=body, fontSize=size + 1, alignment=align),
        "contact": ParagraphStyle("contact", parent=body, alignment=align, textColor=HexColor("#374151")),
        "heading": ParagraphStyle(
            "heading",
            fontName=t.pdf_bold_font,
            fontSize=size + 1,
            leading=size + 4,
            spaceBefore=9,
            spaceAfter=3,
            textColor=HexColor(t.accent),
        ),
        "entry_title": ParagraphStyle("entry_title", parent=body, fontName=t.pdf_bold_font, spaceBefore=4),
        "entry_meta": ParagraphStyle("entry_meta", parent=body, textColor=HexColor("#4B5563")),
        "body": body,
        "bullet": ParagraphStyle("bullet", parent=body, leftIndent=12, bulletIndent=2),
    }


def _heading_rule(t: Template):
    if t.heading_rule == "none":
        return None
    return HRFlowable(
        width="100%",
        thickness=0.8,
        color=HexColor(t.accent),
        spaceBefore=0,
        spaceAfter=4,
    )


def _section_flowables(section: Section, t: Template, s: dict[str, ParagraphStyle]) -> list:
    flowables = [Paragraph(_markup(section.heading.upper()), s["heading"])]
    rule = _heading_rule(t)
    if rule is not None:
        flowables.append(rule)
    flowables += [Paragraph(_markup(text), s["body"]) for text in section.paragraphs]
    for entry in section.entries:
        flowables.append(Paragraph(_markup(entry.title), s["entry_title"]))
        meta = " | ".join(part for part in (entry.subtitle, entry.dates) if part)
        if meta:
            flowables.append(Paragraph(_markup(meta), s["entry_meta"]))
        flowables += [Paragraph(_markup(b), s["bullet"], bulletText="•") for b in entry.bullets]
    flowables += [Paragraph(_markup(b), s["bullet"], bulletText="•") for b in section.bullets]
    return flowables


def _story(model: ResumeDocument, t: Template) -> list:
    s = _styles(t)
    story = [Paragraph(_markup(model.name), s["name"])]
    if model.headline:
        story.append(Paragraph(_markup(model.headline), s["headline"]))
    if model.contact:
        story.append(Paragraph(_markup("  |  ".join(model.contact)), s["contact"]))
    for section in model.sections:
        story += _section_flowables(section, t, s)
    return story


def render_pdf(data: ResumeData, template: Template) -> bytes:
    model = build_document(data)
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title=f"{model.name} - Resume",
        author=model.name,
    )
    doc.build(_story(model, template))
    return buffer.getvalue()
