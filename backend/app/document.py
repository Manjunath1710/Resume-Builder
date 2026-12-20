"""Single source of truth for what appears on the resume.

The TXT, PDF and DOCX exporters all render the ResumeDocument built here, so
section order, labels and wording stay identical across formats. This replaces
the print() calls in format.py and the f-string template in save_resume.py.
"""
import re
from dataclasses import dataclass, field

from .schemas import ResumeData

# Control characters that are invalid in XML. python-docx refuses to write them.
_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")


@dataclass
class Entry:
    title: str
    subtitle: str = ""
    dates: str = ""
    bullets: list[str] = field(default_factory=list)


@dataclass
class Section:
    heading: str
    paragraphs: list[str] = field(default_factory=list)
    entries: list[Entry] = field(default_factory=list)
    bullets: list[str] = field(default_factory=list)


@dataclass
class ResumeDocument:
    name: str
    headline: str
    contact: list[str]
    sections: list[Section]


def _text(value: str) -> str:
    return _CONTROL_CHARS.sub("", value or "").strip()


def _items(values: list[str]) -> list[str]:
    return [t for t in (_text(v) for v in values) if t]


def _join(*parts: str, sep: str = ", ") -> str:
    return sep.join(p for p in (_text(x) for x in parts) if p)


def _range(start: str, end: str) -> str:
    return " – ".join(p for p in (_text(start), _text(end)) if p)


def build_document(data: ResumeData) -> ResumeDocument:
    p = data.personal
    contact = [
        c
        for c in (_text(x) for x in (p.email, p.phone, p.location, p.linkedin, p.github, p.portfolio))
        if c
    ]
    sections: list[Section] = []

    if _text(data.summary):
        sections.append(Section("Professional Summary", paragraphs=[_text(data.summary)]))

    experience = [
        Entry(
            title=_text(e.role),
            subtitle=_join(e.company, e.location),
            dates=_range(e.start_date, e.end_date),
            bullets=_items(e.bullets),
        )
        for e in data.experience
        if _text(e.role)
    ]
    if experience:
        sections.append(Section("Experience", entries=experience))

    education = [
        Entry(
            title=_text(e.institution),
            subtitle=_join(e.degree, e.grade),
            dates=_range(e.start_date, e.end_date),
        )
        for e in data.education
        if _text(e.institution)
    ]
    if education:
        sections.append(Section("Education", entries=education))

    projects = [
        Entry(
            title=_text(x.name),
            subtitle=_join(x.technologies, x.link, sep=" | "),
            bullets=_items(x.bullets),
        )
        for x in data.projects
        if _text(x.name)
    ]
    if projects:
        sections.append(Section("Projects", entries=projects))

    skills = _items(data.skills)
    if skills:
        sections.append(Section("Skills", paragraphs=[", ".join(skills)]))

    certifications = _items(data.certifications)
    if certifications:
        sections.append(Section("Certifications", bullets=certifications))

    achievements = _items(data.achievements)
    if achievements:
        sections.append(Section("Achievements", bullets=achievements))

    extra = [
        f"{label}: {_text(value)}"
        for label, value in (
            ("Date of Birth", p.date_of_birth),
            ("Gender", p.gender),
            ("Nationality", p.nationality),
            ("Languages", p.languages),
            ("Extra-curricular", p.extracurricular),
        )
        if _text(value)
    ]
    if extra:
        sections.append(Section("Additional Details", paragraphs=extra))

    return ResumeDocument(
        name=_text(p.full_name),
        headline=_text(p.headline),
        contact=contact,
        sections=sections,
    )


def render_text(doc: ResumeDocument) -> str:
    """Plain-text version using ASCII-friendly rules, so it pastes cleanly into ATS forms."""
    lines = [doc.name.upper()]
    if doc.headline:
        lines.append(doc.headline)
    if doc.contact:
        lines.append(" | ".join(doc.contact))

    for section in doc.sections:
        heading = section.heading.upper()
        lines += ["", heading, "-" * len(heading)]
        lines += section.paragraphs
        for index, entry in enumerate(section.entries):
            if index:
                lines.append("")
            lines.append(entry.title)
            meta = _join(entry.subtitle, entry.dates, sep=" | ")
            if meta:
                lines.append(meta)
            lines += [f"- {b}" for b in entry.bullets]
        lines += [f"- {b}" for b in section.bullets]

    return "\n".join(lines).rstrip() + "\n"
