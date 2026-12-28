import { Link } from "react-router-dom";
import { sectionLabel, useDrills, useProgress } from "@/lib/pydrills";

export function Loading({ error }: { error: string | null }) {
  return <p className="text-sm text-muted-foreground">{error ? `Could not load drills (${error})` : "Loading drills…"}</p>;
}

export function PyDrills() {
  const { data, error } = useDrills();
  const progress = useProgress();
  const total = data?.sections.reduce((a, s) => a + s.drills.length, 0) ?? 0;
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-card-foreground">Python Drills</h1>
        <p className="max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
          Predict the output of tiny snippets, run them, then step through the dry run.
        </p>
      </header>
      {!data ? (
        <Loading error={error} />
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            {total} drills · {data.sections.reduce((a, s) => a + s.drills.filter((d) => progress[d.id]?.correct).length, 0)}{" "}
            predicted correctly
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {data.sections.map((s) => {
              const seen = s.drills.filter((d) => progress[d.id]?.seen || progress[d.id]?.correct).length;
              const ok = s.drills.filter((d) => progress[d.id]?.correct).length;
              return (
                <li key={s.id}>
                  <Link
                    to={`/pydrills/${s.id}`}
                    className="block h-full rounded-[14px] border border-border bg-card p-4 transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--surface-hover)]/40"
                  >
                    <div className="font-medium text-card-foreground">{sectionLabel(s)}</div>
                    {s.blurb && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{s.blurb}</p>}
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{s.drills.length} drills</span>
                      <span>
                        {seen} seen · {ok} correct
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full bg-[var(--select)]" style={{ width: `${(seen / s.drills.length) * 100}%` }} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
