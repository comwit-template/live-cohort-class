"use client";
import { Suspense, useState } from "react";
import { pickCohort, shortDay, type CourseSummary } from "@/lib/course";
import { useCatalog } from "@/services/app/state/catalog";
import { CohortChoice } from "./cohort-choice";
import { CalendarLink, CohortAction } from "./cohort-actions";
import { WeekRows } from "./week-rows";

/**
 * 한 과정의 8주 시간표. 기수를 바꾸면 날짜가 함께 바뀐다.
 * 목록이 준 기수로 날짜를 먼저 그리고, 주차 내용은 상세 query 가 오면 채운다.
 */
export function CourseTimetable({
  course,
  cohortId,
  onCohort,
  action = true,
}: {
  course: CourseSummary;
  /** 밖에서 기수를 고르는 화면이면 넘긴다. */
  cohortId?: string | null;
  onCohort?(id: string): void;
  action?: boolean;
}) {
  const [own, setOwn] = useState<string | null>(null);
  const picked = cohortId ?? own;
  const cohort =
    course.cohorts.find((item) => item.id === picked) ??
    pickCohort(course.cohorts);
  if (!cohort)
    return <p className="mt-6 text-body">다음 기수 일정은 미정입니다.</p>;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-2 pb-5">
        <CohortChoice
          cohorts={course.cohorts}
          value={cohort.id}
          onChange={onCohort ?? setOwn}
        />
        <CalendarLink cohort={cohort} />
      </div>
      <Suspense fallback={<WeekRows cohort={cohort} weeks={null} />}>
        <Weeks courseId={course.id} cohort={cohort} />
      </Suspense>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[color:var(--line-strong)] pt-6">
        <p className="text-label">
          정원 {cohort.capacity}명 · 모집 {shortDay(cohort.enrollFrom)}–
          {shortDay(cohort.enrollUntil)}
        </p>
        {action ? <CohortAction cohort={cohort} /> : null}
      </div>
    </div>
  );
}
function Weeks({
  courseId,
  cohort,
}: {
  courseId: string;
  cohort: CourseSummary["cohorts"][number];
}) {
  const detail = useCatalog((state) => state.detail.suspend(courseId));
  const sections = detail.isPartial ? null : detail.data?.sections;
  return (
    <WeekRows
      cohort={cohort}
      weeks={
        sections?.map((section, index) => ({
          number: index + 1,
          title: section.title,
          assignment: section.assignment,
          supplies: section.supplies,
        })) ?? null
      }
    />
  );
}
