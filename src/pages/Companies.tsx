import { Link } from "react-router-dom";
import { companies, questions } from "@/lib/content";

export function Companies() {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-card-foreground">Companies</h1>
        <p className="text-[13px] text-muted-foreground">How each company interviews.</p>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2">
        {companies.map((c) => {
          const n = questions.filter((q) => q.companySlugs.includes(c.slug)).length;
          return (
            <li key={c.slug}>
              <Link
                to={`/company/${c.slug}`}
                className="block rounded-[14px] border border-border bg-card p-4 transition-colors hover:border-[var(--accent-border)] hover:bg-[var(--surface-hover)]/40"
              >
                <div className="font-medium text-card-foreground">{c.name}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{n} questions</div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
