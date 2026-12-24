"use client";
import type { ReactNode } from "react";
import { liveHours, shortDay, weekday, type CohortView } from "@/lib/course";
import { Skeleton } from "@/lib/components/ui/skeleton";

export type WeekRow = {
  number: number;
  title: string;
  assignment: string;
  supplies: string;
};

/**
 * 8주 시간표의 줄. 주마다 라이브 시각, 과제, 준비물을 한 줄에 둔다.
 * `weeks` 가 아직 없으면 날짜만 먼저 그리고 나머지는 뼈대로 둔다.
 */
export function WeekRows({
  cohort,
  weeks,
  extra,
}: {
  cohort: CohortView;
  weeks: WeekRow[] | null;
  extra?: (week: WeekRow) => ReactNode;
}) {
  const rows: (WeekRow | number)[] =
    weeks ?? cohort.dates.map((_, index) => index + 1);
  return (
    <ol>
      {rows.map((row) => {
        const number = typeof row === "number" ? row : row.number;
        const week = typeof row === "number" ? null : row;
        const date = cohort.dates[number - 1];
        const now = cohort.currentWeek === number;
        return (
          <li
            key={number}
            className="tt-row"
            data-past={cohort.currentWeek > number || undefined}
            aria-current={now ? "step" : undefined}
          >
            <p className="tt-week flex items-center gap-2 text-label font-semibold">
              {number}주
              {now ? (
                <span
                  className="size-2.5 rounded-full bg-point"
                  aria-label="이번 주"
                />
              ) : null}
            </p>
            <p
              key={date}
              className="tt-date tt-swap"
              style={{ animationDelay: `${(number - 1) * 28}ms` }}
            >
              <time dateTime={date} className="sem-num">
                {shortDay(date)}
              </time>
              <span className="text-label">
                {weekday(date)} {liveHours(date, cohort.liveMinutes)}
              </span>
            </p>
            {week ? (
              <>
                <div className="tt-title">
                  <h3 className="text-[20px] leading-snug font-bold tracking-[-0.03em]">
                    {week.title}
                  </h3>
                  {extra?.(week)}
                </div>
                <Cell label="과제">{week.assignment}</Cell>
                <Cell label="준비물">{week.supplies}</Cell>
              </>
            ) : (
              <>
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}
function Cell({ label, children }: { label: string; children: string }) {
  if (!children) return <span aria-hidden />;
  return (
    <p className="text-body leading-relaxed">
      <span className="mr-2 text-body-sm font-semibold">{label}</span>
      {children}
    </p>
  );
}
