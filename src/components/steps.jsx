import { AddButton, EntryCard, Input, TextArea } from "./ui";

// Each step receives the whole form plus the action helpers defined in App.jsx.

export function PersonalStep({ form, actions }) {
  const p = form.personal;
  const bind = (key) => ({ value: p[key], onChange: (e) => actions.setPersonal(key, e.target.value) });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name *" placeholder="Jane Doe" {...bind("full_name")} />
        <Input label="Headline" placeholder="Full-Stack Developer" {...bind("headline")} />
        <Input label="Email" type="email" placeholder="jane@example.com" {...bind("email")} />
        <Input label="Phone" type="tel" placeholder="+91 98765 43210" {...bind("phone")} />
        <Input label="Location" placeholder="City, State" {...bind("location")} />
        <Input label="LinkedIn" placeholder="linkedin.com/in/janedoe" {...bind("linkedin")} />
        <Input label="GitHub" placeholder="github.com/janedoe" {...bind("github")} />
        <Input label="Portfolio / website" placeholder="janedoe.dev" {...bind("portfolio")} />
      </div>

      <details className="rounded-xl border border-slate-200 p-4">
        <summary className="cursor-pointer text-sm font-medium text-slate-700">Optional personal details</summary>
        <p className="mt-2 text-xs text-slate-500">
          Most recruiters and ATS software don't need these. They only appear on the resume if you fill them in.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input label="Date of birth" placeholder="DD/MM/YYYY" {...bind("date_of_birth")} />
          <Input label="Gender" {...bind("gender")} />
          <Input label="Nationality" {...bind("nationality")} />
          <Input label="Languages known" placeholder="English, Hindi, Kannada" {...bind("languages")} />
          <Input label="Extra-curricular activities" className="sm:col-span-2" {...bind("extracurricular")} />
        </div>
      </details>
    </div>
  );
}

export function SummaryStep({ form, actions }) {
  return (
    <TextArea
      label="Professional summary"
      rows={7}
      maxLength={2000}
      placeholder="Second-year computer science student who builds web apps with Python and React..."
      hint={`${form.summary.length}/2000 characters. Two to four sentences on your strengths and goals.`}
      value={form.summary}
      onChange={(e) => actions.setField("summary", e.target.value)}
    />
  );
}

export function ExperienceStep({ form, actions }) {
  const change = (id, field) => (e) => actions.updateItem("experience", id, field, e.target.value);
  return (
    <div className="space-y-4">
      {form.experience.length === 0 && (
        <p className="text-sm text-slate-500">No experience yet. Internships, part-time jobs and freelance work all count.</p>
      )}
      {form.experience.map((item, i) => (
        <EntryCard
          key={item.id}
          title={item.role || `Role ${i + 1}`}
          onRemove={() => actions.removeItem("experience", item.id)}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Job title" value={item.role} onChange={change(item.id, "role")} />
            <Input label="Company" value={item.company} onChange={change(item.id, "company")} />
            <Input label="Location" value={item.location} onChange={change(item.id, "location")} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Start" placeholder="Jun 2025" value={item.start_date} onChange={change(item.id, "start_date")} />
              <Input label="End" placeholder="Present" value={item.end_date} onChange={change(item.id, "end_date")} />
            </div>
          </div>
          <TextArea
            label="Responsibilities & achievements"
            rows={4}
            hint="One bullet per line. Start with an action verb and add numbers where you can."
            value={item.bullets}
            onChange={change(item.id, "bullets")}
          />
        </EntryCard>
      ))}
      <AddButton onClick={() => actions.addItem("experience")}>+ Add experience</AddButton>
    </div>
  );
}

export function EducationStep({ form, actions }) {
  const change = (id, field) => (e) => actions.updateItem("education", id, field, e.target.value);
  return (
    <div className="space-y-4">
      {form.education.map((item, i) => (
        <EntryCard
          key={item.id}
          title={item.institution || `Education ${i + 1}`}
          onRemove={() => actions.removeItem("education", item.id)}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Institution" value={item.institution} onChange={change(item.id, "institution")} />
            <Input label="Degree / course" placeholder="B.E. Computer Science" value={item.degree} onChange={change(item.id, "degree")} />
            <Input label="Grade" placeholder="CGPA 9.05/10 or 91%" value={item.grade} onChange={change(item.id, "grade")} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Start" placeholder="2025" value={item.start_date} onChange={change(item.id, "start_date")} />
              <Input label="End" placeholder="2029" value={item.end_date} onChange={change(item.id, "end_date")} />
            </div>
          </div>
        </EntryCard>
      ))}
      <AddButton onClick={() => actions.addItem("education")}>+ Add education</AddButton>
    </div>
  );
}

export function SkillsStep({ form, actions }) {
  return (
    <div className="space-y-6">
      <Input
        label="Skills"
        placeholder="Python, C, JavaScript, Git"
        hint="Separate with commas. Use the exact names recruiters search for, such as 'React' or 'SQL'."
        value={form.skills}
        onChange={(e) => actions.setField("skills", e.target.value)}
      />
      <TextArea
        label="Certifications"
        rows={3}
        hint="One per line."
        value={form.certifications}
        onChange={(e) => actions.setField("certifications", e.target.value)}
      />
      <TextArea
        label="Achievements & awards"
        rows={3}
        hint="One per line."
        value={form.achievements}
        onChange={(e) => actions.setField("achievements", e.target.value)}
      />
    </div>
  );
}

export function ProjectsStep({ form, actions }) {
  const change = (id, field) => (e) => actions.updateItem("projects", id, field, e.target.value);
  return (
    <div className="space-y-4">
      {form.projects.map((item, i) => (
        <EntryCard key={item.id} title={item.name || `Project ${i + 1}`} onRemove={() => actions.removeItem("projects", item.id)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Project name" value={item.name} onChange={change(item.id, "name")} />
            <Input label="Link" placeholder="github.com/you/project" value={item.link} onChange={change(item.id, "link")} />
            <Input
              label="Technologies"
              placeholder="React, Flask, PostgreSQL"
              className="sm:col-span-2"
              value={item.technologies}
              onChange={change(item.id, "technologies")}
            />
          </div>
          <TextArea
            label="Description"
            rows={3}
            hint="One bullet per line. Say what it does and what you built."
            value={item.description}
            onChange={change(item.id, "description")}
          />
        </EntryCard>
      ))}
      <AddButton onClick={() => actions.addItem("projects")}>+ Add project</AddButton>
    </div>
  );
}
