import { Link, useParams } from "react-router-dom";
import { QuestionCard } from "@/components/QuestionCard";
import { companyBySlug, companyNotes, questions } from "@/lib/content";

export function CompanyPage() {
  const { slug } = useParams();
  const company = slug ? companyBySlug(slug) : undefined;
  if (!company || !slug) {
    return <p className="text-sm text-muted-foreground">Company not found.</p>;
  }
  const qs = questions.filter((q) => q.companySlugs.includes(slug));
  const notes = companyNotes(slug);
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Link to="/companies" className="text-xs text-muted-foreground hover:text-foreground">← Companies</Link>
          <h1 className="text-2xl font-semibold tracking-tight text-card-foreground">{company.name}</h1>
          {company.loop?.length ? (
            <p className="text-[13px] text-muted-foreground">Loop: {company.loop.join(" → ")}</p>
          ) : null}
          {company.resources?.length ? (
            <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[13px]">
              {company.resources.map((r) =>
                r.url ? (
                  <li key={r.title}>
                    <a href={r.url} className="underline underline-offset-2 hover:text-[var(--select)]" target="_blank" rel="noreferrer">
                      {r.title}
                    </a>
                  </li>
                ) : (
                  <li key={r.title} className="text-muted-foreground">
                    {r.title}
                  </li>
                ),
              )}
            </ul>
          ) : null}
        </div>
        <Link
          to={`/?company=${slug}`}
          className="inline-flex h-8 items-center rounded-[6px] bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-white"
        >
          Open in Lab
        </Link>
      </header>
      {notes && (
        <article className="prose-qbank max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-[14px] border border-border bg-card p-4 text-[13px] leading-relaxed">
          {notes}
        </article>
      )}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-card-foreground">Questions ({qs.length})</h2>
        {qs.map((q) => (
          <QuestionCard key={q.id} q={q} />
        ))}
        {qs.length === 0 && <p className="text-sm text-muted-foreground">No questions tagged yet.</p>}
      </section>
    </div>
  );
}
