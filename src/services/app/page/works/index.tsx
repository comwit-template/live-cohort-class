"use client";
import { Suspense } from "react";
import { useContent } from "@/services/app/state/content";
import { sampleCourse } from "@/lib/course-mode";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { SiteFooter } from "@/services/app/_components/site-footer";
import { WorkWall } from "./work-wall";

// 벽에 붙은 순서대로 모두 본다. 누르면 한 장씩 크게 넘겨 본다.
export default function Works() {
  return (
    <>
      <main className="sem-wrap pt-12 md:pt-24">
        <h1 className="sem-h1">학생 작업</h1>
        {sampleCourse ? (
          <p className="mt-4 text-body text-soft-foreground">
            견본 작업이에요. 학생이 만든 작업으로 바꾸는 자리예요.
          </p>
        ) : null}
        <Suspense fallback={<Skeleton className="mt-12 h-[700px] w-full" />}>
          <WorkList />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
function WorkList() {
  const works = useContent((state) => state.works.suspend()).data;
  return works.length ? (
    <WorkWall works={works} />
  ) : (
    <p className="mt-10 text-body">첫 학기의 작업을 기다리고 있어요.</p>
  );
}
