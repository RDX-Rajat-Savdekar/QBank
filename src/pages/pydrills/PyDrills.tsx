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
      <header className="space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Practice</p>
        <h1 className="text-3xl font-semibold tracking-tight">Python Drills</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          An exhaustive Python review for interviews. Each drill is tiny code plus a tiny input plus a dry run: predict the
          output, run it, then step through it line by line. Companion to the "Python Drill for DSA" YouTube playlist.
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
                    className="block h-full rounded-lg border border-border/80 bg-card p-4 transition-colors hover:border-border hover:bg-accent/50"
                  >
                    <div className="font-medium">{sectionLabel(s)}</div>
                    {s.blurb && <p className="mt-1 line-clamp-3 text-xs text-muted-foreground">{s.blurb}</p>}
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{s.drills.length} drills</span>
                      <span>
                        {seen} seen · {ok} correct
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full bg-primary" style={{ width: `${(seen / s.drills.length) * 100}%` }} />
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
