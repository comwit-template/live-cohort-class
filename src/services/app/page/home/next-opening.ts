import { pickCohort, type CohortView, type CourseSummary } from "@/lib/course";

/** 벽의 빈칸에 들어갈 기수. 신청할 수 있는 것 중 시작이 가장 이른 것, 없으면 대기나 모집 예정인 것. */
export function nextOpening(
  courses: CourseSummary[],
): { course: CourseSummary; cohort: CohortView } | null {
  const early = (a: CohortView, b: CohortView) =>
    a.startsAt < b.startsAt ? -1 : 1;
  const cohorts = courses.flatMap((course) => course.cohorts).sort(early);
  const cohort = pickCohort(cohorts.filter((item) => item.stage === "before"));
  const course = courses.find((item) => item.id === cohort?.courseId);
  return cohort && course ? { course, cohort } : null;
}
