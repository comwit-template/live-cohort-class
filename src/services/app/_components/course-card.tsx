"use client";
import Link from "next/link";
import {
  clock,
  pickCohort,
  shortDay,
  weekday,
  type CourseSummary,
} from "@/lib/course";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { Photo } from "./photo";

/**
 * 과정 하나(홈·목록 공용). 시작 날짜를 가장 크게 보여 준다. 평범한 `<Link>` 이고, 상세 첫 화면은
 * catalog 모델의 `seed` 가 이 목록 항목으로 그린다.
 */
export function CourseCard({ course }: { course: CourseSummary }) {
  const cohort = pickCohort(course.cohorts);
  return (
    <Link href={`/courses/${course.id}`} className="group block">
      <Photo
        image={course.thumbnail}
        ratio="3 / 2"
        className="[&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-[1.02]"
      />
      <div className="mt-5 flex items-start justify-between gap-6">
        <div className="min-w-0">
          <h3 className="text-[26px] leading-tight font-bold tracking-[-0.04em] md:text-[34px]">
            {course.title}
          </h3>
          <p className="mt-2 max-w-md text-body text-soft-foreground">
            {course.summary}
          </p>
        </div>
        {cohort ? (
          <p className="shrink-0 text-right">
            <span className="sem-num block text-[64px] md:text-[88px]">
              {shortDay(cohort.startsAt)}
            </span>
            <span className="mt-2 block text-label">
              {weekday(cohort.startsAt)} {clock(cohort.startsAt)}
            </span>
          </p>
        ) : null}
      </div>
      <p className="mt-4 flex flex-wrap gap-x-4 border-t border-[color:var(--line-strong)] pt-3 text-label">
        {cohort ? (
          <span className="font-semibold">
            {cohort.name} {cohort.recruitLabel}
          </span>
        ) : null}
        {course.instructorName ? <span>{course.instructorName}</span> : null}
        <span className="ml-auto">{course.priceLabel}</span>
      </p>
    </Link>
  );
}

/** CourseCard 와 같은 자리·크기의 뼈대. */
export function CourseCardBones() {
  return (
    <div aria-hidden>
      <Skeleton className="aspect-[3/2] w-full" />
      <Skeleton className="mt-5 h-9 w-2/3" />
      <Skeleton className="mt-3 h-5 w-5/6" />
      <Skeleton className="mt-6 h-5 w-full" />
    </div>
  );
}
