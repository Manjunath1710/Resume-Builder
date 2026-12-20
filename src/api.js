// Empty base in development (Vite proxies /api). Set VITE_API_BASE for a separately hosted API.
const BASE = import.meta.env.VITE_API_BASE ?? "";

async function readError(response) {
  try {
    const body = await response.json();
    if (Array.isArray(body.detail)) {
      return body.detail.map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`).join(" ");
    }
    if (typeof body.detail === "string") return body.detail;
  } catch {
    // The response wasn't JSON. Fall through to the generic message.
  }
  return `Request failed (${response.status}).`;
}

export async function fetchTemplates() {
  const response = await fetch(`${BASE}/api/templates`);
  if (!response.ok) throw new Error(await readError(response));
  return (await response.json()).templates;
}

export async function exportResume(format, resume, template) {
  const response = await fetch(`${BASE}/api/export/${format}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume, template }),
  });
  if (!response.ok) throw new Error(await readError(response));

  const disposition = response.headers.get("Content-Disposition") ?? "";
  const filename = /filename="([^"]+)"/.exec(disposition)?.[1] ?? `resume.${format}`;
  const url = URL.createObjectURL(await response.blob());
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
