import { Link, useParams } from "react-router-dom";
import { articleById } from "@/lib/content";
import { Badge } from "@/components/ui/badge";

function dateLabel(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function ArticlePage() {
  const { id } = useParams();
  const article = id ? articleById(id) : undefined;
  if (!article) {
    return <p className="text-sm text-muted-foreground">Article not found.</p>;
  }
  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <Link to="/articles" className="text-sm text-muted-foreground hover:underline">
        ← Articles
      </Link>
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {article.company && <Badge>{article.company}</Badge>}
          {article.date && (
            <time className="text-xs text-muted-foreground" dateTime={article.date}>
              {dateLabel(article.date)}
            </time>
          )}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">{article.title}</h1>
        {article.summary && (
          <p className="text-base leading-relaxed text-muted-foreground">{article.summary}</p>
        )}
      </header>
      <div
        className="prose-article text-[15px] leading-7"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />
      {article.file && (() => {
        const pdfUrl = `${import.meta.env.BASE_URL}${article.file.replace(/^\//, "")}`;
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">{article.file.split("/").pop()}</span>
              <a
                href={pdfUrl}
                className="inline-flex h-8 items-center rounded-[6px] border border-border bg-card px-3 text-xs font-medium text-card-foreground transition-colors hover:bg-[var(--surface-hover)]"
                target="_blank"
                rel="noreferrer"
              >
                Open PDF
              </a>
            </div>
            <object
              data={`${pdfUrl}#view=FitH`}
              type="application/pdf"
              aria-label={article.title}
              className="h-[80vh] w-full rounded-[14px] border border-border bg-[var(--surface-sunken)]"
            >
              <iframe
                title={article.title}
                src={`${pdfUrl}#view=FitH`}
                className="h-[80vh] w-full rounded-[14px] border-0 bg-[var(--surface-sunken)]"
              />
            </object>
          </div>
        );
      })()}
    </article>
  );
}
