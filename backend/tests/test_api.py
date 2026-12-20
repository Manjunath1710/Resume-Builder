from io import BytesIO

from docx import Document
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

SAMPLE = {
    "template": "modern",
    "resume": {
        "personal": {
            "full_name": "Asha Rao",
            "headline": "Full-Stack Developer",
            "email": "asha@example.com",
            "phone": "+91 90000 00000",
            "location": "Bengaluru, Karnataka",
            "github": "github.com/asha",
            "languages": "English, Hindi, Kannada",
        },
        "summary": "Builds web apps with Python and React.",
        "experience": [
            {
                "role": "Intern",
                "company": "Acme",
                "location": "Remote",
                "start_date": "Jun 2025",
                "end_date": "Aug 2025",
                "bullets": ["Built a REST API", "", "Wrote unit tests"],
            }
        ],
        "education": [
            {
                "institution": "Example College",
                "degree": "B.E. CSE",
                "start_date": "2025",
                "end_date": "2029",
                "grade": "CGPA 9.05/10",
            }
        ],
        "projects": [
            {"name": "Quiz App", "technologies": "Python, Flask", "link": "", "bullets": ["Scored quizzes"]}
        ],
        "skills": ["Python", "C", "  JavaScript  "],
        "certifications": ["Volleyball championship"],
        "achievements": [],
    },
}


def test_health_and_templates():
    assert client.get("/api/health").json() == {"status": "ok"}
    ids = [t["id"] for t in client.get("/api/templates").json()["templates"]]
    assert ids == ["classic", "modern", "minimal"]


def test_txt_export_sections_in_order():
    r = client.post("/api/export/txt", json=SAMPLE)
    assert r.status_code == 200
    assert r.headers["content-disposition"] == 'attachment; filename="Asha_Rao_resume.txt"'
    text = r.text
    assert text.startswith("ASHA RAO")
    positions = [text.index(h) for h in ("EXPERIENCE", "EDUCATION", "PROJECTS", "SKILLS", "CERTIFICATIONS")]
    assert positions == sorted(positions)
    assert "- Built a REST API" in text
    assert "- \n" not in text  # Blank bullets are dropped.
    assert "JavaScript" in text


def test_pdf_export():
    r = client.post("/api/export/pdf", json=SAMPLE)
    assert r.status_code == 200
    assert r.headers["content-type"] == "application/pdf"
    assert r.content.startswith(b"%PDF-")


def test_docx_export_contains_text():
    r = client.post("/api/export/docx", json=SAMPLE)
    assert r.status_code == 200
    doc = Document(BytesIO(r.content))
    body = "\n".join(p.text for p in doc.paragraphs)
    assert "Asha Rao" in body
    assert "EXPERIENCE" in body  # Headings are uppercased.
    assert "Quiz App" in body


def test_pdf_keeps_special_characters_literal():
    from pypdf import PdfReader

    payload = {
        "resume": {
            "personal": {"full_name": "R&D Lead"},
            "skills": ["Worked on R&D", "Built <Dashboard>", "C<3"],
        },
        "template": "classic",
    }
    r = client.post("/api/export/pdf", json=payload)
    assert r.status_code == 200
    extracted = PdfReader(BytesIO(r.content)).pages[0].extract_text()
    assert "R&D" in extracted
    assert "<Dashboard>" in extracted
    assert "C<3" in extracted


def test_every_template_renders_in_every_format():
    for template in ("classic", "modern", "minimal"):
        payload = {**SAMPLE, "template": template}
        for fmt in ("pdf", "docx", "txt"):
            assert client.post(f"/api/export/{fmt}", json=payload).status_code == 200


def test_blank_name_is_rejected():
    r = client.post("/api/export/txt", json={"resume": {"personal": {"full_name": "   "}}})
    assert r.status_code == 422


def test_unknown_template_and_format_are_rejected():
    assert client.post("/api/export/txt", json={**SAMPLE, "template": "fancy"}).status_code == 422
    assert client.post("/api/export/rtf", json=SAMPLE).status_code == 422
