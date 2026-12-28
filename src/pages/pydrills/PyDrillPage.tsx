import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ensurePyodide,
  pyodideStatus,
  runPython,
  setPyodideSink,
  type RunLine,
} from "@/lib/pyodide";
import { markProgress, pydrillSourceUrl, sameOutput, sectionLabel, useDrills, useProgress } from "@/lib/pydrills";
import { Loading } from "./PyDrills";

const Monaco = lazy(() => import("@monaco-editor/react").then((m) => ({ default: m.default })));

type EditorLike = {
  getValue: () => string;
  revealLineInCenterIfOutsideViewport: (n: number) => void;
  createDecorationsCollection: (d: unknown[]) => { set: (d: unknown[]) => void; clear: () => void };
};

export function PyDrillPage() {
  const { section, id } = useParams();
  const { data, error } = useDrills();
  if (!data) return <Loading error={error} />;
  const s = data.sections.find((x) => x.id === section);
  const idx = s ? s.drills.findIndex((d) => d.id === id) : -1;
  if (!s || idx < 0) return <p className="text-sm text-muted-foreground">Drill not found. <Link className="underline" to="/pydrills">Back</Link></p>;
  const all = data.sections.flatMap((x) => x.drills);
  const gi = all.findIndex((d) => d.id === id);
  return (
    <DrillView
      key={id}
      drill={s.drills[idx]}
      sectionTitle={sectionLabel(s)}
      sectionId={s.id}
      prev={all[gi - 1]}
      next={all[gi + 1]}
    />
  );
}

function DrillView({
  drill,
  sectionTitle,
  sectionId,
  prev,
  next,
}: {
  drill: import("@/lib/pydrills").Drill;
  sectionTitle: string;
  sectionId: string;
  prev?: import("@/lib/pydrills").Drill;
  next?: import("@/lib/pydrills").Drill;
}) {
  const progress = useProgress();
  const [code, setCode] = useState(drill.code);
  const [predict, setPredict] = useState(true);
  const [guess, setGuess] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [lines, setLines] = useState<RunLine[]>([]);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [stepping, setStepping] = useState(false);
  const editorRef = useRef<EditorLike | null>(null);
  const decoRef = useRef<{ set: (d: unknown[]) => void; clear: () => void } | null>(null);
  const monacoRef = useRef<unknown>(null);
  const extra = drill.runs === "local";
  const deeper = drill.level === "extra";
  const trace = drill.trace;
  const cur = trace[Math.min(step, trace.length - 1)];
  const prevVars = step > 0 ? trace[step - 1].vars : {};
  const showOut = !predict || revealed;

  useEffect(() => {
    markProgress(drill.id, { seen: true });
  }, [drill.id]);

  // highlight the traced line
  useEffect(() => {
    const ed = editorRef.current;
    if (!ed) return;
    decoRef.current?.clear();
    decoRef.current = null;
    if (stepping && cur?.line) {
      decoRef.current = ed.createDecorationsCollection([
        {
          range: { startLineNumber: cur.line, startColumn: 1, endLineNumber: cur.line, endColumn: 1 },
          options: { isWholeLine: true, className: "pydrill-line" },
        },
      ]);
      ed.revealLineInCenterIfOutsideViewport(cur.line);
    }
  }, [stepping, cur]);

  const run = useCallback(async () => {
    setLines([]);
    setPyodideSink((line) => setLines((prev) => [...prev, line]));
    setRunning(true);
    try {
      await ensurePyodide();
      await runPython(editorRef.current?.getValue() ?? code, drill.id);
    } catch (err) {
      setLines((prev) => [...prev, { text: String(err), kind: "err" }]);
    } finally {
      setRunning(false);
    }
  }, [code, drill.id]);

  function check() {
    const ok = sameOutput(guess, drill.expected);
    setCorrect(ok);
    setRevealed(true);
    if (ok) markProgress(drill.id, { correct: true });
  }

  const changed = useMemo(
    () => new Set(Object.keys(cur?.vars || {}).filter((k) => cur.vars[k] !== prevVars[k])),
    [cur, prevVars],
  );
  const p = progress[drill.id] || {};

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <Link to={`/pydrills/${sectionId}`} className="text-xs text-muted-foreground hover:text-foreground">
          ← {sectionTitle}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">{drill.title}</h1>
          {deeper && <Badge>extra</Badge>}
          {extra && <Badge>run locally</Badge>}
          {p.correct && <Badge className="border-emerald-500/50 text-emerald-600">predicted</Badge>}
        </div>
        {drill.why && <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Why: </span>{drill.why}</p>}
        {drill.video && (
          <a
            href={`${drill.video.url}?t=${drill.video.t}`}
            target="_blank"
            rel="noreferrer"
            title={drill.video.video}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400"
          >
            ▶ Watch the dry run on YouTube ({Math.floor(drill.video.t / 60)}:{String(drill.video.t % 60).padStart(2, "0")})
          </a>
        )}
        <div className="flex flex-wrap gap-1.5">
          {drill.tags.map((t) => (
            <Badge key={t}>{t}</Badge>
          ))}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">Code (editable)</span>
            <div className="flex items-center gap-1">
              <Button size="sm" variant="default" disabled={extra || running} onClick={() => void run()} title={extra ? "Needs local Python (threads etc.)" : undefined}>
                {running ? "Running…" : pyodideStatus() === "loading" ? "Loading Python…" : "Run ▶"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setCode(drill.code);
                  setLines([]);
                }}
              >
                Reset
              </Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-[14px] border border-border">
            <Suspense fallback={<p className="p-3 text-xs text-muted-foreground">Loading editor…</p>}>
              <Monaco
                height="20rem"
                language="python"
                value={code}
                theme="vs-dark"
                options={{ minimap: { enabled: false }, fontSize: 13, scrollBeyondLastLine: false, glyphMargin: false }}
                onMount={(editor, monaco) => {
                  editorRef.current = editor as unknown as EditorLike;
                  monacoRef.current = monaco;
                }}
                onChange={(v) => setCode(v ?? "")}
              />
            </Suspense>
          </div>
          {extra && <p className="text-xs text-muted-foreground">This drill needs a real interpreter (threads, processes, ...). Run it locally; the dry run below still works.</p>}
          {!extra && (
            <pre className="min-h-16 max-h-48 overflow-auto rounded-[14px] border border-border bg-[var(--surface-sunken)] p-3 font-mono text-[12px] text-foreground">
              {!showOut ? (
                <span className="text-muted-foreground">Output hidden: predict it first, then press Check.</span>
              ) : lines.length === 0 ? (
                <span className="text-muted-foreground">Press Run to execute.</span>
              ) : (
                lines.map((l, i) => (
                  <span key={i} className={l.kind === "err" ? "text-red-400" : l.kind === "ok" ? "text-emerald-400" : l.kind === "meta" ? "text-muted-foreground" : ""}>
                    {l.text}
                    {"\n"}
                  </span>
                ))
              )}
            </pre>
          )}
        </section>

        <section className="min-w-0 space-y-4">
          <div className="space-y-3 rounded-[14px] border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium">Predict the output</h2>
              <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={predict}
                  onChange={(e) => {
                    setPredict(e.target.checked);
                    setRevealed(false);
                    setCorrect(null);
                  }}
                />
                predict mode
              </label>
            </div>
            {predict ? (
              <>
                <textarea
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  rows={3}
                  placeholder="Type what print() will output, one line per print…"
                  className="w-full rounded-md border border-border bg-background p-2 font-mono text-[12px]"
                  disabled={revealed}
                />
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={check} disabled={revealed || !guess.trim()}>Check</Button>
                  {!revealed && <Button size="sm" variant="ghost" onClick={() => setRevealed(true)}>Give up, show</Button>}
                  {revealed && (
                    <Button size="sm" variant="ghost" onClick={() => { setRevealed(false); setCorrect(null); setGuess(""); }}>
                      Try again
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">Predict mode is off: output is always shown.</p>
            )}
            {showOut && (
              <div className="space-y-1">
                {correct !== null && (
                  <p className={`text-sm font-medium ${correct ? "text-emerald-600" : "text-red-500"}`}>
                    {correct ? "Correct" : "Not quite"}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">Expected output</p>
                <pre className="overflow-auto rounded-md bg-muted p-2 font-mono text-[12px]">{drill.expected || "(no output)"}</pre>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-[14px] border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium">Step through</h2>
              <Button
                size="sm"
                variant={stepping ? "default" : "outline"}
                onClick={() => {
                  setStepping((v) => !v);
                  setStep(0);
                }}
              >
                {stepping ? "Stop" : "Start"}
              </Button>
            </div>
            {stepping && trace.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" disabled={step <= 0} onClick={() => setStep((s) => s - 1)}>◀ Prev</Button>
                  <input
                    type="range"
                    min={0}
                    max={trace.length - 1}
                    value={step}
                    onChange={(e) => setStep(Number(e.target.value))}
                    className="min-w-0 flex-1"
                    aria-label="Trace step"
                  />
                  <Button size="sm" variant="outline" disabled={step >= trace.length - 1} onClick={() => setStep((s) => s + 1)}>Next ▶</Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  step {step + 1}/{trace.length} · line {cur.line ?? "—"} · {cur.fn} · {cur.event}
                </p>
                {cur.error && <p className="rounded-md bg-red-500/10 p-2 font-mono text-xs text-red-500">{cur.error}</p>}
                <table className="w-full text-left font-mono text-[12px]">
                  <thead className="text-[11px] text-muted-foreground">
                    <tr><th className="pr-3 font-medium">name</th><th className="font-medium">value</th></tr>
                  </thead>
                  <tbody>
                    {Object.keys(cur.vars).length === 0 && (
                      <tr><td colSpan={2} className="text-muted-foreground">(no variables yet)</td></tr>
                    )}
                    {Object.entries(cur.vars).map(([k, v]) => (
                      <tr key={k} className={changed.has(k) ? "bg-yellow-400/20" : ""}>
                        <td className="pr-3 align-top">{k}</td>
                        <td className="break-all">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-xs text-muted-foreground">stdout so far</p>
                <pre className="min-h-8 overflow-auto rounded-[6px] border border-border bg-[var(--surface-sunken)] p-2 font-mono text-[12px] text-foreground">
                  {!showOut ? <span className="text-muted-foreground">hidden until you check your prediction</span> : cur.out || <span className="text-muted-foreground">(nothing yet)</span>}
                </pre>
                {predict && !showOut && <p className="text-[11px] text-muted-foreground">The dry run shows variables only; stdout stays hidden in predict mode.</p>}
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="rounded-[14px] border border-amber-500/35 bg-amber-500/10 p-3.5 text-[13px]">
        <span className="font-medium">Gotcha: </span>
        {drill.gotcha}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 text-sm">
        {prev ? (
          <Link className="text-muted-foreground hover:text-foreground" to={`/pydrills/${prev.section}/${prev.id}`}>← {prev.title}</Link>
        ) : <span />}
        <a className="text-xs text-muted-foreground underline" href={pydrillSourceUrl(drill.source)} target="_blank" rel="noreferrer">
          View source
        </a>
        {next ? (
          <Link className="text-muted-foreground hover:text-foreground" to={`/pydrills/${next.section}/${next.id}`}>{next.title} →</Link>
        ) : <span />}
      </footer>
    </div>
  );
}
