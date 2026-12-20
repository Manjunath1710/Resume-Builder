# Resume Builder

A web version of the original Python Resume Generator. You fill in a multi-step form, see a live preview, pick a template, and download the resume as PDF, DOCX or TXT. Progress is saved in the browser.

## Project layout

```
resume-builder/
├── backend/                 FastAPI API (Python)
│   ├── app/
│   │   ├── main.py          Routes: /api/templates, /api/export/{pdf|docx|txt}
│   │   ├── schemas.py       Validated request models (replaces input_handler.py)
│   │   ├── document.py      Shared document model and TXT renderer (replaces format.py + save_resume.py)
│   │   ├── templates.py     Template definitions (Classic, Modern, Minimal)
│   │   ├── pdf_export.py    ReportLab PDF export (replaces pdf_generator.py)
│   │   └── docx_export.py   python-docx export
│   ├── tests/test_api.py
│   ├── requirements.txt
│   └── requirements-dev.txt
└── frontend/                React + Vite + Tailwind CSS
    ├── src/
    │   ├── App.jsx          Layout, stepper, export buttons, template picker
    │   ├── components/steps.jsx          The six form steps
    │   ├── components/ResumePreview.jsx  Live preview and template styles
    │   ├── components/ui.jsx             Shared form controls
    │   ├── resumeModel.js   Form state to API payload, and preview section rules
    │   ├── useAutosave.js   localStorage autosave
    │   └── api.js           API calls and file download
    └── vite.config.js       Proxies /api to localhost:8000 in development
```



## API

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| GET | `/api/health` | | `{"status": "ok"}` |
| GET | `/api/templates` | | List of templates (`id`, `name`, `description`) |
| POST | `/api/export/pdf`, `/api/export/docx`, `/api/export/txt` | `{"resume": {...}, "template": "classic"}` | The file, as an attachment |

Validation errors return HTTP 422 with the offending field names.

