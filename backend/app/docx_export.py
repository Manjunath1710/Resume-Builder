"""DOCX export with python-docx. Output is a single column with real heading styles."""
from io import BytesIO

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor

from .document import Section, build_document
from .schemas import ResumeData
from .templates import Template


def _bottom_border(paragraph, hex_color: str) -> None:
    # Add the border before spacing or alignment is set, so the XML children stay in schema order.
    p_pr = paragraph._p.get_or_add_pPr()
    borders = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    for key, value in (("w:val", "single"), ("w:sz", "6"), ("w:space", "1"), ("w:color", hex_color.lstrip("#"))):
        bottom.set(qn(key), value)
    borders.append(bottom)
    p_pr.append(borders)


def _section_heading(doc: Document, section: Section, t: Template) -> None:
    p = doc.add_paragraph()
    if t.heading_rule != "none":
        _bottom_border(p, t.accent)
    run = p.add_run(section.heading.upper())
    run.bold = True
    run.font.size = Pt(t.body_size + 1)
    run.font.color.rgb = RGBColor.from_string(t.accent.lstrip("#"))
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True


def render_docx(data: ResumeData, template: Template) -> bytes:
    model = build_document(data)
    doc = Document()

    page = doc.sections[0]
    page.page_width, page.page_height = Mm(210), Mm(297)
    page.left_margin = page.right_margin = Mm(18)
    page.top_margin = page.bottom_margin = Mm(16)

    normal = doc.styles["Normal"]
    normal.font.name = template.docx_font
    normal.font.size = Pt(template.body_size)
    normal.paragraph_format.space_after = Pt(2)

    align = WD_ALIGN_PARAGRAPH.CENTER if template.centered_header else WD_ALIGN_PARAGRAPH.LEFT

    name = doc.add_paragraph()
    name.alignment = align
    name_run = name.add_run(model.name)
    name_run.bold = True
    name_run.font.size = Pt(template.body_size + 9)

    if model.headline:
        doc.add_paragraph(model.headline).alignment = align
    if model.contact:
        doc.add_paragraph("  |  ".join(model.contact)).alignment = align

    for section in model.sections:
        _section_heading(doc, section, template)
        for text in section.paragraphs:
            doc.add_paragraph(text)
        for entry in section.entries:
            title = doc.add_paragraph()
            title.paragraph_format.space_before = Pt(4)
            title.paragraph_format.keep_with_next = True
            title.add_run(entry.title).bold = True
            meta = " | ".join(part for part in (entry.subtitle, entry.dates) if part)
            if meta:
                meta_p = doc.add_paragraph()
                meta_p.paragraph_format.keep_with_next = True
                meta_p.add_run(meta).italic = True
            for bullet in entry.bullets:
                doc.add_paragraph(bullet, style="List Bullet")
        for bullet in section.bullets:
            doc.add_paragraph(bullet, style="List Bullet")

    doc.core_properties.title = f"{model.name} - Resume"
    doc.core_properties.author = model.name
    buffer = BytesIO()
    doc.save(buffer)
    return buffer.getvalue()
