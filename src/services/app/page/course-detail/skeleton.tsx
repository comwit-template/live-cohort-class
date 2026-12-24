"use client";

import { Skeleton } from "@/lib/components/ui/skeleton";

/**
 * 상세 라우트 `courses/[id]` 의 Suspense fallback(seed 도 캐시도 없는 첫 진입). state·캐시를 읽지 않는 순수 UI(page.ai.md).
 * 파생 프로젝트는 자기 상세 구조에 맞게 뼈대만 바꾼다.
 */
export function CourseDetailSkeleton() {
  return (
    <main aria-busy="true" className="sem-wrap pt-10 md:pt-20">
      <Skeleton className="h-16 w-2/3" />
      <Skeleton className="mt-6 h-6 w-1/2" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
        <Skeleton className="aspect-[3/2] w-full" />
        <div className="space-y-5">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-28 w-3/4" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </main>
  );
}

/**
 * 상세 리소스가 목록 시드만 가진 동안(상세 전용 필드가 `undefined`) 그 자리만 채우는 뼈대.
 * 시드로 이미 그린 제목·가격 등은 그대로 두고, 응답이 오면 같은 자리에 실제 섹션이 들어간다.
 */
export function CourseActionBones() {
  return <Skeleton aria-hidden className="h-[52px] w-full" />;
}

export function CourseSectionBones({ lines = 3 }: { lines?: number }) {
  return (
    <div aria-hidden className="mt-2 space-y-2">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className={index === lines - 1 ? "h-4 w-2/3" : "h-4 w-full"}
        />
      ))}
    </div>
  );
}

export function CurriculumBones() {
  return (
    <section aria-busy="true" className="mt-10">
      <Skeleton className="h-6 w-24" />
      <div className="mt-2 space-y-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </section>
  );
}
