// Form state <-> API payload, plus the section rules used by the live preview.
// buildSections() mirrors backend/app/document.py, so the preview matches the exports.

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export const BLANK = {
  experience: () => ({ id: uid(), role: "", company: "", location: "", start_date: "", end_date: "", bullets: "" }),
  education: () => ({ id: uid(), institution: "", degree: "", start_date: "", end_date: "", grade: "" }),
  projects: () => ({ id: uid(), name: "", technologies: "", link: "", description: "" }),
};

export const emptyResume = () => ({
  template: "classic",
  personal: {
    full_name: "", headline: "", email: "", phone: "", location: "", linkedin: "", github: "", portfolio: "",
    date_of_birth: "", gender: "", nationality: "", languages: "", extracurricular: "",
  },
  summary: "",
  experience: [],
  education: [],
  projects: [],
  skills: "",
  certifications: "",
  achievements: "",
});

const trim = (s = "") => s.trim();
const lines = (s = "") => s.split("\n").map(trim).filter(Boolean);
const commas = (s = "") => s.split(",").map(trim).filter(Boolean);
const trimObject = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, trim(v)]));

// Converts the form state into the ResumeData shape the backend expects.
export function toPayload(form) {
  return {
    personal: trimObject(form.personal),
    summary: trim(form.summary),
    experience: form.experience
      .filter((e) => trim(e.role))
      .map((e) => ({
        role: trim(e.role), company: trim(e.company), location: trim(e.location),
        start_date: trim(e.start_date), end_date: trim(e.end_date), bullets: lines(e.bullets),
      })),
    education: form.education
      .filter((e) => trim(e.institution))
      .map((e) => ({
        institution: trim(e.institution), degree: trim(e.degree), start_date: trim(e.start_date),
        end_date: trim(e.end_date), grade: trim(e.grade),
      })),
    projects: form.projects
      .filter((p) => trim(p.name))
      .map((p) => ({ name: trim(p.name), technologies: trim(p.technologies), link: trim(p.link), bullets: lines(p.description) })),
    skills: commas(form.skills),
    certifications: lines(form.certifications),
    achievements: lines(form.achievements),
  };
}

export function validate(form) {
  return trim(form.personal.full_name) ? null : "Add your full name on the Personal step before exporting.";
}

const join = (sep, ...parts) => parts.filter(Boolean).join(sep);
const range = (start, end) => join(" – ", start, end);

export function contactLine(p) {
  return [p.email, p.phone, p.location, p.linkedin, p.github, p.portfolio].filter(Boolean);
}

export function buildSections(r) {
  const sections = [];
  if (r.summary) sections.push({ heading: "Professional Summary", paragraphs: [r.summary] });
  if (r.experience.length) {
    sections.push({
      heading: "Experience",
      entries: r.experience.map((e) => ({
        title: e.role, subtitle: join(", ", e.company, e.location),
        dates: range(e.start_date, e.end_date), bullets: e.bullets,
      })),
    });
  }
  if (r.education.length) {
    sections.push({
      heading: "Education",
      entries: r.education.map((e) => ({
        title: e.institution, subtitle: join(", ", e.degree, e.grade),
        dates: range(e.start_date, e.end_date), bullets: [],
      })),
    });
  }
  if (r.projects.length) {
    sections.push({
      heading: "Projects",
      entries: r.projects.map((p) => ({
        title: p.name, subtitle: join(" | ", p.technologies, p.link), dates: "", bullets: p.bullets,
      })),
    });
  }
  if (r.skills.length) sections.push({ heading: "Skills", paragraphs: [r.skills.join(", ")] });
  if (r.certifications.length) sections.push({ heading: "Certifications", bullets: r.certifications });
  if (r.achievements.length) sections.push({ heading: "Achievements", bullets: r.achievements });

  const p = r.personal;
  const extra = [
    ["Date of Birth", p.date_of_birth], ["Gender", p.gender], ["Nationality", p.nationality],
    ["Languages", p.languages], ["Extra-curricular", p.extracurricular],
  ]
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);
  if (extra.length) sections.push({ heading: "Additional Details", paragraphs: extra });

  return sections;
}
