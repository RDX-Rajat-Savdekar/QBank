import { Link, useParams } from "react-router-dom";
import { QuestionCard } from "@/components/QuestionCard";
import { questions, typeById } from "@/lib/content";

export function TypePage() {
  const { id } = useParams();
  const type = id ? typeById(id) : undefined;
  if (!type || !id) {
    return <p className="text-sm text-muted-foreground">Type not found.</p>;
  }
  const followup = id === "followup";
  const qs = followup
    ? questions.filter((q) => q.hasFollowup)
    : questions.filter((q) => q.type === id);
  const labTo = followup ? "/?followup=1" : `/?type=${id}`;
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <Link to="/types" className="text-xs text-muted-foreground hover:text-foreground">← Question types</Link>
          <h1 className="text-2xl font-semibold tracking-tight text-card-foreground">{type.title}</h1>
          <div
            className="prose-qbank mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground"
            dangerouslySetInnerHTML={{ __html: type.content }}
          />
        </div>
        <Link
          to={labTo}
          className="inline-flex h-8 items-center rounded-[6px] bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-white"
        >
          Open in Lab
        </Link>
      </header>
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-card-foreground">Questions ({qs.length})</h2>
        {qs.map((q) => (
          <QuestionCard key={q.id} q={q} />
        ))}
        {qs.length === 0 && (
          <p className="text-sm text-muted-foreground">No questions in this category yet.</p>
        )}
      </section>
    </div>
  );
}
