"use client";
import { Suspense } from "react";
import { useContent } from "@/services/app/state/content";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { SiteFooter } from "@/services/app/_components/site-footer";
import { WorkWall } from "./work-wall";

// 벽에 붙은 순서대로 모두 본다. 누르면 한 장씩 크게 넘겨 본다.
export default function Works() {
  return (
    <>
      <main className="sem-wrap pt-12 md:pt-24">
        <h1 className="sem-h1">과정별 작품</h1>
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
    <p className="mt-10 text-body">아직 등록한 작품이 없습니다.</p>
  );
}
