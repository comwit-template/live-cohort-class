"use client";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ALL_COURSES, useCatalog } from "@/services/app/state/catalog";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { TimetableBoard } from "@/services/app/_components/timetable-board";
import { SiteFooter } from "@/services/app/_components/site-footer";

// 과정과 기수를 고르면 8주의 날짜가 함께 바뀐다. 고른 과정은 주소에 남아 그대로 보낼 수 있다.
export default function Schedule() {
  return (
    <>
      <main className="sem-wrap pt-12 md:pt-24">
        <h1 className="sem-h1">8주 시간표</h1>
        <div className="mt-8 md:mt-12">
          <Suspense fallback={<Skeleton className="h-[640px] w-full" />}>
            <Board />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
function Board() {
  const router = useRouter();
  const course = useSearchParams().get("course");
  const courses = useCatalog((state) =>
    state.list.suspend(ALL_COURSES),
  ).data.items.filter((item) => item.cohorts.length);
  if (!courses.length)
    return <p className="text-body">다음 학기 시간표를 준비하고 있어요.</p>;
  return (
    <TimetableBoard
      courses={courses}
      first={course}
      onChange={(id) =>
        router.replace(`/schedule?course=${id}`, { scroll: false })
      }
    />
  );
}
