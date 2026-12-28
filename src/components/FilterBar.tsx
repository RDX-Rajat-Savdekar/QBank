import { SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { filtersFromSearch, filtersToSearch } from "@/lib/filter-core.mjs";
import { getFacetOptions } from "@/lib/filter-options";
import { Facet } from "./ui/facet";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

type Filters = ReturnType<typeof filtersFromSearch>;

export function FilterBar({ count }: { count: number }) {
  const [params, setParams] = useSearchParams();
  const filters = filtersFromSearch(params);

  function set(next: Filters) {
    const qs = filtersToSearch(next);
    setParams(qs, { replace: true });
  }

  const options = useMemo(() => getFacetOptions(), []);

  const moreCount =
    filters.topic.length +
    filters.round.length +
    filters.year.length +
    filters.status.length +
    filters.evidence.length +
    (filters.has_solution ? 1 : 0) +
    (filters.leetcode ? 1 : 0) +
    (filters.followup ? 1 : 0);

  const [showMore, setShowMore] = useState(moreCount > 0);
  const expanded = showMore || moreCount > 0;

  const active =
    Boolean(filters.q) ||
    filters.company.length + filters.type.length + filters.difficulty.length + moreCount > 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          className="min-w-[200px] flex-1 rounded-[14px]"
          value={filters.q}
          placeholder="Search title, prompt, tags"
          onChange={(e) => set({ ...filters, q: e.target.value })}
          aria-label="Search questions"
        />
        <Facet label="Company" values={options.company} selected={filters.company} onChange={(company) => set({ ...filters, company })} />
        <Facet label="Type" values={options.type} selected={filters.type} onChange={(type) => set({ ...filters, type })} />
        <Facet label="Difficulty" values={options.difficulty} selected={filters.difficulty} onChange={(difficulty) => set({ ...filters, difficulty })} />
        <Button
          variant="outline"
          size="sm"
          className={expanded ? "border-[var(--accent-border)] bg-accent text-accent-foreground" : ""}
          onClick={() => setShowMore((v) => !v)}
        >
          <SlidersHorizontal className="size-3.5" />
          Filters{moreCount > 0 ? ` (${moreCount})` : ""}
        </Button>
        {active && (
          <Button variant="ghost" size="sm" onClick={() => setParams("", { replace: true })}>
            <X className="size-3.5" /> Clear
          </Button>
        )}
      </div>
      {expanded && (
        <div className="flex flex-wrap gap-2 rounded-[14px] border border-border bg-card p-3">
          <Facet label="Topic" values={options.topic} selected={filters.topic} onChange={(topic) => set({ ...filters, topic })} />
          <Facet label="Round" values={options.round} selected={filters.round} onChange={(round) => set({ ...filters, round })} />
          <Facet label="Year" values={options.year} selected={filters.year} onChange={(year) => set({ ...filters, year })} />
          <Facet label="Status" values={options.status} selected={filters.status} onChange={(status) => set({ ...filters, status })} />
          <Facet label="Evidence" values={options.evidence} selected={filters.evidence} onChange={(evidence) => set({ ...filters, evidence })} />
          <label className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-border bg-muted px-2.5 text-xs">
            <input
              type="checkbox"
              checked={filters.has_solution}
              onChange={(e) => set({ ...filters, has_solution: e.target.checked })}
            />
            Has solution
          </label>
          <label className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-border bg-muted px-2.5 text-xs">
            <input
              type="checkbox"
              checked={filters.leetcode}
              onChange={(e) => set({ ...filters, leetcode: e.target.checked })}
            />
            LeetCode-mapped
          </label>
          <label className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[6px] border border-border bg-muted px-2.5 text-xs">
            <input
              type="checkbox"
              checked={filters.followup}
              onChange={(e) => set({ ...filters, followup: e.target.checked })}
            />
            Follow-up
          </label>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{count} questions</p>
    </div>
  );
}
