import { buildSections, contactLine } from "../resumeModel";

// Visual settings per template. Keep these in step with backend/app/templates.py.
const LOOKS = {
  classic: { font: "'Times New Roman', Times, serif", accent: "#000000", centered: true, rule: true },
  modern: { font: "Calibri, Arial, sans-serif", accent: "#1D4ED8", centered: false, rule: true },
  minimal: { font: "Arial, Helvetica, sans-serif", accent: "#111827", centered: false, rule: false },
};

export function TemplatePicker({ templates, value, onChange }) {
  if (templates.length === 0) {
    return <p className="text-sm text-slate-500">Templates load from the API. Start the backend to see them.</p>;
  }
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {templates.map((t) => {
        const selected = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            aria-pressed={selected}
            className={`rounded-xl border p-3 text-left transition ${
              selected
                ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <span className="block text-sm font-semibold">{t.name}</span>
            <span className="mt-1 block text-xs text-slate-500">{t.description}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function ResumePreview({ resume, templateId }) {
  const look = LOOKS[templateId] ?? LOOKS.classic;
  const p = resume.personal;
  const contact = contactLine(p);
  const sections = buildSections(resume);

  return (
    <article
      className="mx-auto min-h-[1123px] w-full max-w-[794px] bg-white p-10 text-[13px] leading-relaxed text-slate-900 shadow"
      style={{ fontFamily: look.font }}
    >
      <header className={look.centered ? "text-center" : ""}>
        <h1 className="text-2xl font-bold">
          {p.full_name || <span className="text-slate-300">Your Name</span>}
        </h1>
        {p.headline && <p className="text-[14px]">{p.headline}</p>}
        {contact.length > 0 && <p className="mt-1 text-[12px] text-slate-600">{contact.join("  |  ")}</p>}
      </header>

      {sections.map((section) => (
        <section key={section.heading} className="mt-5">
          <h2
            className="pb-1 text-[12px] font-bold tracking-wide"
            style={{ color: look.accent, borderBottom: look.rule ? `1px solid ${look.accent}` : "none" }}
          >
            {section.heading.toUpperCase()}
          </h2>

          <div className="mt-2 space-y-2">
            {section.paragraphs?.map((text, i) => (
              <p key={i} className="whitespace-pre-line">{text}</p>
            ))}

            {section.entries?.map((entry, i) => {
              const meta = [entry.subtitle, entry.dates].filter(Boolean).join(" | ");
              return (
                <div key={i}>
                  <p className="font-bold">{entry.title}</p>
                  {meta && <p className="text-[12px] text-slate-600">{meta}</p>}
                  {entry.bullets.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-5">
                      {entry.bullets.map((b, j) => (
                        <li key={j}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}

            {section.bullets && (
              <ul className="list-disc space-y-0.5 pl-5">
                {section.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ))}
    </article>
  );
}
