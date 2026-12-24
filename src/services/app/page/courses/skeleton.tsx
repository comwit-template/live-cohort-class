"use client";

import { Skeleton } from "@/lib/components/ui/skeleton";
import { CourseCardBones } from "@/services/app/_components/course-card";

/** 목록 Suspense 경계의 fallback. CourseList 와 같은 자리·크기로 그린다. 상태를 읽지 않는 순수 UI(page.ai.md). */
export function CourseListSkeleton() {
  return (
    <div aria-busy="true">
      <Skeleton className="mt-6 h-11 w-72" />
      <ul className="mt-10 grid gap-x-10 gap-y-20 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <li key={index}>
            <CourseCardBones />
          </li>
        ))}
      </ul>
    </div>
  );
}
