import { Check } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { sectionLabel, useDrills, useProgress } from "@/lib/pydrills";
import { Loading } from "./PyDrills";

export function PyDrillSection() {
  const { section } = useParams();
  const { data, error } = useDrills();
  const progress = useProgress();
  const s = data?.sections.find((x) => x.id === section);
  if (!data) return <Loading error={error} />;
  if (!s) return <p className="text-sm text-muted-foreground">Unknown section. <Link className="underline" to="/pydrills">Back</Link></p>;
  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <Link to="/pydrills" className="text-xs text-muted-foreground hover:text-foreground">← Python Drills</Link>
        <h1 className="text-3xl font-semibold tracking-tight">{sectionLabel(s)}</h1>
        {s.blurb && <p className="max-w-2xl whitespace-pre-line text-sm text-muted-foreground">{s.blurb}</p>}
      </header>
      <ul className="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-card">
        {s.drills.map((d) => {
          const p = progress[d.id] || {};
          return (
            <li key={d.id}>
              <Link to={`/pydrills/${s.id}/${d.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--surface-hover)]/50">
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                    p.correct ? "border-[var(--accent-border)] bg-accent text-[var(--select)]" : p.seen ? "border-[var(--accent-border)]/60 text-[var(--select)]" : "border-border"
                  }`}
                  title={p.correct ? "Predicted correctly" : p.seen ? "Seen" : "Not started"}
                >
                  {(p.correct || p.seen) && <Check className="size-3" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{d.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{d.tags.join(" · ")}</span>
                </span>
                {d.level === "extra" && <Badge>extra</Badge>}
                {d.runs === "local" && <Badge>run locally</Badge>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
