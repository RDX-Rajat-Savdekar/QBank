import { Link } from "react-router-dom";
import { questions, typePages } from "@/lib/content";

export function Types() {
  const pages = [...typePages].sort((a, b) => {
    if (a.id === "followup") return -1;
    if (b.id === "followup") return 1;
    return a.title.localeCompare(b.title);
  });
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-card-foreground">Question types</h1>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2">
        {pages.map((t) => {
          const n =
            t.id === "followup"
              ? questions.filter((q) => q.hasFollowup).length
              : questions.filter((q) => q.type === t.id).length;
          return (
            <li key={t.id}>
              <Link
                to={`/type/${t.id}`}
                className="block rounded-[14px] border border-border bg-card p-4 transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--surface-hover)]/40"
              >
                <div className="font-medium text-card-foreground">{t.title}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{n} questions</div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
