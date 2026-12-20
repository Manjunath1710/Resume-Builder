import { useEffect, useState } from "react";

const LIST_KEYS = ["experience", "education", "projects"];

// Merges saved data over the defaults so a stale or partial save can't break the form.
function load(key, makeInitial) {
  const base = makeInitial();
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (!saved || typeof saved !== "object") return base;
    const merged = { ...base, ...saved, personal: { ...base.personal, ...saved.personal } };
    for (const listKey of LIST_KEYS) {
      if (!Array.isArray(merged[listKey])) merged[listKey] = [];
    }
    return merged;
  } catch {
    return base;
  }
}

// Keeps form state in localStorage, saving 400 ms after the last change.
export default function useAutosave(key, makeInitial) {
  const [state, setState] = useState(() => load(key, makeInitial));
  const [lastSaved, setLastSaved] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(state));
        setLastSaved(new Date());
      } catch {
        // Storage is full or blocked (for example, some private modes). The form still works without saving.
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [key, state]);

  const reset = () => {
    localStorage.removeItem(key);
    setState(makeInitial());
  };

  return { form: state, setForm: setState, lastSaved, reset };
}
