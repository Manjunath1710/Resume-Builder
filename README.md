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

## Run locally

You need Python 3.12 or newer and Node.js 20 or newer.

**1. Backend**

```bash
cd backend
python -m venv .venv
# Windows:      .venv\Scripts\activate
# macOS/Linux:  source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Check it at http://localhost:8000/docs (interactive API docs).

**2. Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Run the tests

```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest
```

## API

| Method | Path | Body | Returns |
| --- | --- | --- | --- |
| GET | `/api/health` | | `{"status": "ok"}` |
| GET | `/api/templates` | | List of templates (`id`, `name`, `description`) |
| POST | `/api/export/pdf`, `/api/export/docx`, `/api/export/txt` | `{"resume": {...}, "template": "classic"}` | The file, as an attachment |

Validation errors return HTTP 422 with the offending field names.

## Configuration

| Variable | Where | Purpose |
| --- | --- | --- |
| `CORS_ORIGINS` | Backend | Comma-separated frontend origins allowed to call the API. Defaults to `http://localhost:5173`. |
| `VITE_API_BASE` | Frontend build | Full URL of the API when the frontend is hosted separately, for example `https://resume-api.onrender.com`. Leave unset in development. |

## Deployment

- **Backend (Render, Railway, or Fly.io):** root directory `backend`, start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, and set `CORS_ORIGINS` to your frontend URL.
- **Frontend (Vercel or Netlify):** root directory `frontend`, build command `npm run build`, output directory `dist`, and set `VITE_API_BASE` to your backend URL.

## Known limitations

- PDF and DOCX use standard Latin fonts. Names or text in scripts such as Kannada or Devanagari won't display. To support them, register a TTF font (for example Noto Sans) in `pdf_export.py` and `docx_export.py`.
- Resumes are not stored on the server. Progress lives in the browser's localStorage, so it is per-browser and per-device.
- There is no login, database or AI rewriting yet. They can be added later without changing the export pipeline.
