import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FilterBar } from "@/components/FilterBar";
import { QuestionCard } from "@/components/QuestionCard";
import { questions } from "@/lib/content";
import { applyFilters, filtersFromSearch } from "@/lib/filter-core.mjs";
import { searchIds } from "@/lib/search";

export function Home() {
  const [params] = useSearchParams();
  const filters = filtersFromSearch(params);
  const visible = useMemo(() => {
    const hits = searchIds(filters.q);
    const filtered = applyFilters(questions, filters);
    if (!hits) return filtered;
    return filtered.filter((q) => hits.has(q.id));
  }, [params.toString()]);
  const recent = useMemo(
    () =>
      [...questions]
        .filter((q) => q.updated_at)
        .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))
        .slice(0, 5),
    [],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-card-foreground">Questions</h1>
          <p className="text-[13px] text-muted-foreground">
            Browse by company, type and difficulty. Practice happens in the lab.
          </p>
        </div>
        <Link
          to={params.toString() ? `/?${params.toString()}` : "/"}
          className="inline-flex h-8 items-center rounded-[6px] bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-white"
        >
          Open in Lab
        </Link>
      </div>
      <FilterBar count={visible.length} />
      {recent.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Recently added:{" "}
          {recent.map((q, i) => (
            <span key={q.id}>
              {i > 0 ? " · " : ""}
              <Link to={`/q/${q.id}`} className="underline underline-offset-2">
                {q.title}
              </Link>
            </span>
          ))}
        </p>
      )}
      <div className="space-y-2.5">
        {visible.map((q) => (
          <QuestionCard key={q.id} q={q} />
        ))}
        {visible.length === 0 && (
          <p className="text-sm text-muted-foreground">No questions match these filters.</p>
        )}
      </div>
    </div>
  );
}
