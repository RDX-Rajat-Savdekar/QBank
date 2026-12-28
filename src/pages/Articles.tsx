import { Link } from "react-router-dom";
import { articles } from "@/lib/content";
import { Badge } from "@/components/ui/badge";

function dateLabel(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function byDate(a: { date?: string }, b: { date?: string }) {
  return String(b.date || "").localeCompare(String(a.date || ""));
}

function ArticleList({ items }: { items: typeof articles }) {
  if (items.length === 0) {
    return <p className="py-6 text-sm text-muted-foreground">Nothing here yet.</p>;
  }
  return (
    <ul className="grid gap-3">
      {items.map((a) => (
        <li key={a.id}>
          <Link
            to={`/article/${a.id}`}
            className="group block rounded-[14px] border border-border bg-card p-4 transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--surface-hover)]/40"
          >
            <div className="min-w-0 space-y-1.5">
              <h2 className="text-[15px] font-medium tracking-tight text-card-foreground group-hover:text-[var(--select)]">
                {a.title}
              </h2>
              {a.summary && (
                <p className="max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{a.summary}</p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {a.company && <Badge>{a.company}</Badge>}
                {a.file && <Badge>pdf</Badge>}
                {a.date && (
                  <span className="text-[11px] text-muted-foreground">{dateLabel(a.date)}</span>
                )}
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Articles() {
  const research = articles.filter((a) => a.file).sort(byDate);
  const notes = articles.filter((a) => !a.file).sort(byDate);
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-card-foreground">Articles</h1>
          <p className="max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            Research briefs, loop mechanics and onsite writeups.
          </p>
        </header>
        <ArticleList items={research} />
      </section>
      <section className="space-y-4">
        <header className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight text-card-foreground">Writeups</h2>
        </header>
        <ArticleList items={notes} />
      </section>
    </div>
  );
}
