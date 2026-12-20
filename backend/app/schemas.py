"""Validated request models.

These replace the input() prompts in input_handler.py. Everything the browser
sends is checked here before any exporter runs.
"""
from enum import Enum
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Line = Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)]
Short = Annotated[str, StringConstraints(strip_whitespace=True, max_length=160)]
Long = Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)]


class _Model(BaseModel):
    # Unknown keys are dropped. The frontend sends an "id" per entry for React keys.
    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")


class Personal(_Model):
    full_name: Short = Field(..., min_length=1)
    headline: Short = ""
    email: Short = ""
    phone: Short = ""
    location: Short = ""
    linkedin: Line = ""
    github: Line = ""
    portfolio: Line = ""
    # Optional. Most ATS software and recruiters don't need these, so they only
    # appear on the resume when they are filled in.
    date_of_birth: Short = ""
    gender: Short = ""
    nationality: Short = ""
    languages: Line = ""
    extracurricular: Line = ""


class Experience(_Model):
    role: Short = ""
    company: Short = ""
    location: Short = ""
    start_date: Short = ""
    end_date: Short = ""
    bullets: list[Line] = Field(default_factory=list, max_length=12)


class Education(_Model):
    institution: Short = ""
    degree: Short = ""
    start_date: Short = ""
    end_date: Short = ""
    grade: Short = ""  # Free text, so "CGPA 9.05/10" and "91%" both work.


class Project(_Model):
    name: Short = ""
    technologies: Line = ""
    link: Line = ""
    bullets: list[Line] = Field(default_factory=list, max_length=8)


class ResumeData(_Model):
    personal: Personal
    summary: Long = ""
    experience: list[Experience] = Field(default_factory=list, max_length=15)
    education: list[Education] = Field(default_factory=list, max_length=10)
    projects: list[Project] = Field(default_factory=list, max_length=15)
    skills: list[Line] = Field(default_factory=list, max_length=60)
    certifications: list[Line] = Field(default_factory=list, max_length=30)
    achievements: list[Line] = Field(default_factory=list, max_length=30)


class ExportRequest(_Model):
    resume: ResumeData
    # Must match the ids in templates.TEMPLATES.
    template: Literal["classic", "modern", "minimal"] = "classic"


class ExportFormat(str, Enum):
    pdf = "pdf"
    docx = "docx"
    txt = "txt"
