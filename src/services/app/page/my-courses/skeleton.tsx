"use client";

import { Skeleton } from "@/lib/components/ui/skeleton";

/** 내 학기 Suspense 경계의 fallback. 순수 UI(page.ai.md). */
export function MyCourseListSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="h-7 w-60" />
      <div className="mt-10 grid gap-14 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Skeleton className="h-60 w-full" />
        <Skeleton className="h-60 w-full" />
      </div>
      <Skeleton className="mt-14 h-80 w-full" />
    </div>
  );
}
