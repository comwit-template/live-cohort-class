"use client";
import type { CohortView } from "@/lib/course";

/** 기수 고르기. 고르면 시간표 날짜가 함께 바뀐다. */
export function CohortChoice({
  cohorts,
  value,
  onChange,
}: {
  cohorts: CohortView[];
  value: string | null;
  onChange(id: string): void;
}) {
  return (
    <div role="group" aria-label="기수" className="sem-choice">
      {cohorts.map((cohort) => (
        <button
          key={cohort.id}
          type="button"
          aria-pressed={cohort.id === value}
          onClick={() => onChange(cohort.id)}
        >
          {cohort.name}{" "}
          <span className="text-body-sm font-normal">
            {cohort.recruitLabel}
          </span>
        </button>
      ))}
    </div>
  );
}
