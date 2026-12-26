"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { keepPreviousKey } from "@/lib/state";
import { pickCohort } from "@/lib/course";
import { useCatalog } from "@/services/app/state/catalog";
import { Button } from "@/lib/components/ui/button";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { useVisitorRefresh } from "@/services/app/_components/visitor-only";
import { CourseTimetable } from "@/services/app/_components/course-timetable";
import { Photo } from "@/services/app/_components/photo";
import { RefundRules } from "@/services/app/_components/refund-estimate";
import { SiteFooter } from "@/services/app/_components/site-footer";
import { CourseNotFound } from "./not-found";
import { CurriculumSection } from "./curriculum-section";
import { CourseWorks } from "./course-works";
import { ReviewsSection } from "./reviews-section";
import { ApplyPanel, ApplyBar } from "./apply-panel";
import {
  CourseActionBones,
  CourseSectionBones,
  CurriculumBones,
} from "./skeleton";

export { CourseDetailSkeleton } from "./skeleton";
export { CourseNotFound } from "./not-found";

/**
 * 라우트 `courses/[id]` 의 본문. URL 의 id 는 서버 params 가 아니라 여기서 `useParams` 로 읽는다.
 * 그래야 본문이 서버 왕복 없이 바로 그려진다.
 */
export function CourseDetailRoute() {
  const { id } = useParams<{ id?: string }>();
  return <CourseDetail courseId={id} />;
}

// 읽는 상태: useCatalog detail(.suspend(courseId)). 목록에서 들어오면 목록 항목이 seed 라 제목·기수·가격을 바로 그리고
// 상세 전용 영역(소개·강사·주차 내용)만 뼈대로 둔다(state.ai.md → Detail seed). `data === null` 은 없는·비공개 과정이다.
export default function CourseDetail({
  courseId,
}: {
  courseId: string | undefined;
}) {
  const catalog = useCatalog((state) => ({
    // 뒤로 가는 동안 라우터에서 ID가 사라져도 이 화면의 마지막 조회를 유지한다.
    detail: state.detail.suspend(courseId ?? keepPreviousKey),
    actions: state.actions,
  }));
  const [picked, setPicked] = useState<string | null>(null);
  useVisitorRefresh(
    () =>
      Promise.all([
        catalog.actions.refreshDetail(),
        catalog.actions.refreshReviews(),
      ]),
    courseId,
  );
  const course = catalog.detail.data;
  if (courseId == null && !course && !catalog.detail.isSuccess) return null;
  if (!course) return <CourseNotFound />;
  // 전체(CourseView)면 값, seed 만 있으면 null.
  const full = catalog.detail.isPartial ? null : catalog.detail.data;
  const bones = !full && !catalog.detail.isError;
  const cohort =
    course.cohorts.find((item) => item.id === picked) ??
    pickCohort(course.cohorts);
  const apply = { course, cohort, enrollment: full?.enrollment ?? null };

  return (
    <>
      <main className="pb-10">
        <div className="sem-wrap pt-10 md:pt-20">
          <h1 className="sem-h1">{course.title}</h1>
          <p className="sem-prose mt-5">{course.summary}</p>
        </div>
        <div className="sem-wrap mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
          <Photo image={course.thumbnail} ratio="3 / 2" eager />
          <ApplyPanel
            {...apply}
            onCohort={setPicked}
            fallback={bones ? <CourseActionBones /> : null}
          />
        </div>
        {catalog.detail.isError ? (
          <p className="sem-wrap mt-8 flex items-center gap-2 text-body text-destructive">
            상세 정보를 불러오지 못했습니다.
            <Button
              variant="link"
              onClick={() => catalog.actions.refreshDetail()}
            >
              다시 시도
            </Button>
          </p>
        ) : null}

        <section className="sem-wrap pt-24 md:pt-36">
          <h2 className="sem-h2">
            {course.format === "cohort"
              ? `${course.weekCount}주 시간표`
              : "커리큘럼"}
          </h2>
          <div className="mt-8">
            {course.format === "cohort" ? (
              <CourseTimetable
                course={course}
                cohortId={cohort?.id}
                onCohort={setPicked}
                action={false}
              />
            ) : full ? (
              <CurriculumSection sections={full.sections} />
            ) : bones ? (
              <CurriculumBones />
            ) : null}
          </div>
        </section>

        {full?.scene ? (
          <div className="pt-24 md:pt-36">
            <Photo
              image={full.scene}
              ratio="2 / 1"
              focus="50% 28%"
              className="max-md:!aspect-[3/2]"
            />
          </div>
        ) : null}

        <section className="sem-wrap grid gap-14 pt-20 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14 md:pt-28">
          {full ? (
            <MarkdownViewer
              value={full.description}
              className="max-w-[38em] text-[17px] leading-[1.75] [&_h2]:text-[26px] [&_h2]:font-bold [&_h2]:tracking-[-0.04em]"
            />
          ) : bones ? (
            <CourseSectionBones lines={6} />
          ) : null}
          {full?.instructor ? (
            <Link href={`/teachers#${full.instructor.id}`} className="block">
              <Photo
                className="max-lg:max-w-[min(42vw,22svh)]"
                image={full.instructor.image}
                ratio="4 / 5"
                focus="50% 20%"
              />
              <p className="mt-4 text-[22px] font-bold tracking-[-0.03em]">
                {full.instructor.name}
              </p>
              <p className="mt-2 text-body text-soft-foreground">
                {full.instructor.bio}
              </p>
            </Link>
          ) : null}
        </section>

        <CourseWorks courseId={course.id} />

        {full && (full.refundLines.length || full.refundPolicy) ? (
          <section className="sem-wrap pt-24">
            <h2 className="text-[26px] font-bold tracking-[-0.04em]">
              환불 기준
            </h2>
            <div className="sem-prose mt-4">
              <RefundRules lines={full.refundLines} extra={full.refundPolicy} />
            </div>
          </section>
        ) : null}
        <ReviewsSection courseId={course.id} />
      </main>
      <SiteFooter />
      <ApplyBar {...apply} />
    </>
  );
}
