import { useEffect, useState } from "react";
import { exportResume, fetchTemplates } from "./api";
import ResumePreview, { TemplatePicker } from "./components/ResumePreview";
import {
  EducationStep,
  ExperienceStep,
  PersonalStep,
  ProjectsStep,
  SkillsStep,
  SummaryStep,
} from "./components/steps";
import { BLANK, emptyResume, toPayload, validate } from "./resumeModel";
import useAutosave from "./useAutosave";

const STEPS = [
  { label: "Personal", Component: PersonalStep },
  { label: "Summary", Component: SummaryStep },
  { label: "Experience", Component: ExperienceStep },
  { label: "Education", Component: EducationStep },
  { label: "Skills", Component: SkillsStep },
  { label: "Projects", Component: ProjectsStep },
];

const FORMATS = ["pdf", "docx", "txt"];

const navButton =
  "rounded-lg px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 bg-white hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

export default function App() {
  const { form, setForm, lastSaved, reset } = useAutosave("resume-builder:v1", emptyResume);
  const [step, setStep] = useState(0);
  const [templates, setTemplates] = useState([]);
  const [busyFormat, setBusyFormat] = useState(null);
  const [notice, setNotice] = useState(null); // { type: "error" | "success", text }

  useEffect(() => {
    fetchTemplates()
      .then(setTemplates)
      .catch(() => setNotice({ type: "error", text: "Can't reach the API. Start the backend on port 8000." }));
  }, []);

  const actions = {
    setField: (key, value) => setForm((f) => ({ ...f, [key]: value })),
    setPersonal: (key, value) => setForm((f) => ({ ...f, personal: { ...f.personal, [key]: value } })),
    addItem: (key) => setForm((f) => ({ ...f, [key]: [...f[key], BLANK[key]()] })),
    removeItem: (key, id) => setForm((f) => ({ ...f, [key]: f[key].filter((item) => item.id !== id) })),
    updateItem: (key, id, field, value) =>
      setForm((f) => ({
        ...f,
        [key]: f[key].map((item) => (item.id === id ? { ...item, [field]: value } : item)),
      })),
  };

  async function handleExport(format) {
    const problem = validate(form);
    if (problem) {
      setNotice({ type: "error", text: problem });
      return;
    }
    setBusyFormat(format);
    setNotice(null);
    try {
      await exportResume(format, toPayload(form), form.template);
      setNotice({ type: "success", text: `${format.toUpperCase()} downloaded.` });
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setBusyFormat(null);
    }
  }

  function handleReset() {
    if (window.confirm("Clear everything you've entered? This can't be undone.")) {
      reset();
      setStep(0);
      setNotice(null);
    }
  }

  const { Component: CurrentStep, label } = STEPS[step];
  const resume = toPayload(form);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <h1 className="text-lg font-bold">Resume Builder</h1>
            <p className="text-xs text-slate-500">
              {lastSaved ? `All changes saved at ${lastSaved.toLocaleTimeString()}` : "Your progress is saved in this browser"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
              Reset
            </button>
            {FORMATS.map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => handleExport(format)}
                disabled={busyFormat !== null}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busyFormat === format ? "Preparing…" : `Export ${format.toUpperCase()}`}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-2">
        <section className="space-y-4">
          {notice && (
            <p
              role="status"
              className={`rounded-lg px-4 py-3 text-sm ${
                notice.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
              }`}
            >
              {notice.text}
            </p>
          )}

          <nav className="flex flex-wrap gap-2" aria-label="Form steps">
            {STEPS.map((s, i) => (
              <button
                key={s.label}
                type="button"
                onClick={() => setStep(i)}
                aria-current={i === step ? "step" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                  i === step
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {i + 1}. {s.label}
              </button>
            ))}
          </nav>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-5 text-xl font-semibold">{label}</h2>
            <CurrentStep form={form} actions={actions} />
          </div>

          <div className="flex justify-between">
            <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 0} className={navButton}>
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              disabled={step === STEPS.length - 1}
              className={navButton}
            >
              Next →
            </button>
          </div>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <TemplatePicker
            templates={templates}
            value={form.template}
            onChange={(id) => actions.setField("template", id)}
          />
          <div className="max-h-[calc(100vh-12rem)] overflow-auto rounded-2xl bg-slate-200 p-4">
            <ResumePreview resume={resume} templateId={form.template} />
          </div>
        </aside>
      </main>
    </div>
  );
}
