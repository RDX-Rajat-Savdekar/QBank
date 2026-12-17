import { useEffect, useState } from "react";

export const PYDRILLS_REPO = "https://github.com/RDX-Rajat-Savdekar/python-drills";
export const pydrillSourceUrl = (source: string) => `${PYDRILLS_REPO}/blob/main/${source}`;

export type TraceStep = {
  line: number | null;
  fn: string;
  event: string;
  vars: Record<string, string>;
  out: string;
  error?: string;
};

export type Drill = {
  id: string;
  title: string;
  section: string;
  tags: string[];
  gotcha: string;
  why: string;
  level: "core" | "extra";
  runs?: "anywhere" | "local";
  code: string;
  expected: string;
  trace: TraceStep[];
  source: string;
  /** Set when a published "Python Drill for DSA" video dry-runs this drill: jump straight to its chapter. */
  video?: { url: string; t: number; video: string };
};

export type DrillSection = { id: string; title: string; blurb: string; drills: Drill[] };
export type DrillData = { version: number; sections: DrillSection[] };

let cache: Promise<DrillData> | null = null;

export function loadDrills(): Promise<DrillData> {
  if (!cache) {
    cache = fetch(`${import.meta.env.BASE_URL}pydrills.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`pydrills.json: ${r.status}`);
        return r.json() as Promise<DrillData>;
      })
      .catch((e) => {
        cache = null;
        throw e;
      });
  }
  return cache;
}

export function useDrills() {
  const [data, setData] = useState<DrillData | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    loadDrills().then(
      (d) => alive && setData(d),
      (e) => alive && setError(String(e)),
    );
    return () => {
      alive = false;
    };
  }, []);
  return { data, error };
}

// --- progress (localStorage) ---
const KEY = "qbank.pydrills.progress.v1";
export type Progress = Record<string, { seen?: boolean; correct?: boolean }>;

export function readProgress(): Progress {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as Progress;
  } catch {
    return {};
  }
}

export function markProgress(id: string, patch: { seen?: boolean; correct?: boolean }) {
  const p = readProgress();
  const cur = p[id] || {};
  p[id] = { ...cur, ...patch, correct: cur.correct || patch.correct };
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event("pydrills-progress"));
}

export function useProgress(): Progress {
  const [p, setP] = useState<Progress>(readProgress);
  useEffect(() => {
    const f = () => setP(readProgress());
    window.addEventListener("pydrills-progress", f);
    window.addEventListener("storage", f);
    return () => {
      window.removeEventListener("pydrills-progress", f);
      window.removeEventListener("storage", f);
    };
  }, []);
  return p;
}

export const sameOutput = (a: string, b: string) => {
  const n = (s: string) =>
    s
      .trim()
      .split(/\r?\n/)
      .map((l) => l.trim())
      .join("\n");
  return n(a) === n(b);
};

export const sectionLabel = (s: DrillSection) => s.title.replace(/^\d+[-_ ]*/, "") || s.title;
