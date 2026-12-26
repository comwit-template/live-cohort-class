"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  liveHours,
  shortDay,
  weekday,
  type CohortView,
  type CourseSummary,
  type CourseView,
} from "@/lib/course";
import { CohortChoice } from "@/services/app/_components/cohort-choice";
import { CohortAction } from "@/services/app/_components/cohort-actions";

type Apply = {
  course: CourseSummary;
  cohort: CohortView | null;
  enrollment: CourseView["enrollment"];
};
function Action({ course, cohort, enrollment }: Apply) {
  if (enrollment)
    return (
      <Link
        href={cohort ? "/account/courses" : `/learn/${course.id}`}
        className="sem-btn w-full"
      >
        {cohort ? "내 학기 열기" : "이어서 보기"}
      </Link>
    );
  if (cohort)
    return <CohortAction cohort={cohort} className="sem-btn w-full" point />;
  if (course.format === "cohort")
    return <p className="text-label">다음 기수 일정은 미정입니다.</p>;
  return (
    <Link
      href={`/checkout/course/${course.id}`}
      className="sem-btn w-full"
      data-point
    >
      {course.isFree ? "무료 수강 신청하기" : "수강 신청하기"}
    </Link>
  );
}

/** 사진 옆에서 기수를 고르고 신청한다. 고른 기수는 아래 시간표와 함께 움직인다. */
export function ApplyPanel({
  onCohort,
  fallback,
  ...apply
}: Apply & { onCohort(id: string): void; fallback: ReactNode }) {
  const { course, cohort } = apply;
  return (
    <div className="flex flex-col">
      {cohort ? (
        <>
          <CohortChoice
            cohorts={course.cohorts}
            value={cohort.id}
            onChange={onCohort}
          />
          <p key={cohort.id} className="tt-swap mt-6">
            <time
              dateTime={cohort.startsAt}
              className="sem-num block text-[132px]"
            >
              {shortDay(cohort.startsAt)}
            </time>
            <span className="mt-2 block text-label">개강일</span>
          </p>
          <dl className="mt-6 grid grid-cols-[64px_1fr] gap-y-2 text-body">
            <dt className="text-soft-foreground">수업</dt>
            <dd>
              매주 {weekday(cohort.startsAt)}요일{" "}
              {liveHours(cohort.startsAt, cohort.liveMinutes)}
            </dd>
            <dt className="text-soft-foreground">기간</dt>
            <dd>
              {shortDay(cohort.startsAt)}–{shortDay(cohort.endsAt)},{" "}
              {course.weekCount}주
            </dd>
            <dt className="text-soft-foreground">모집</dt>
            <dd>
              {shortDay(cohort.enrollFrom)}–{shortDay(cohort.enrollUntil)}
            </dd>
            <dt className="text-soft-foreground">정원</dt>
            <dd>
              {cohort.capacity}명
              {cohort.canEnroll && cohort.remaining <= 3
                ? `, ${cohort.remaining}자리 남음`
                : ""}
            </dd>
          </dl>
        </>
      ) : null}
      <p className="mt-8 text-[28px] font-bold tracking-[-0.03em] lg:mt-auto lg:pt-8">
        {course.priceLabel}
        {course.originalPriceLabel ? (
          <span className="ml-3 text-body font-normal text-muted-foreground line-through">
            {course.originalPriceLabel}
          </span>
        ) : null}
      </p>
      <div className="mt-4 max-md:hidden">
        {fallback ?? <Action {...apply} />}
      </div>
    </div>
  );
}

/** 휴대폰에서는 신청 단추가 탭 위에 붙어 있다. */
export function ApplyBar(apply: Apply) {
  return (
    <div className="sem-applybar md:hidden">
      <Action {...apply} />
    </div>
  );
}
