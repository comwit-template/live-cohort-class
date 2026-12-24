"use client";
import { Suspense } from "react";
import { useContent } from "@/services/app/state/content";
import { Photo } from "@/services/app/_components/photo";

/** 이 과정에서 나온 작업. 옆으로 넘겨 본다. */
export function CourseWorks({ courseId }: { courseId: string }) {
  return (
    <Suspense fallback={null}>
      <Works courseId={courseId} />
    </Suspense>
  );
}
function Works({ courseId }: { courseId: string }) {
  const works = useContent((state) => state.works.suspend()).data.filter(
    (work) => work.courseId === courseId,
  );
  if (!works.length) return null;
  return (
    <section className="pt-24 md:pt-36">
      <h2 className="sem-h2 sem-wrap">이 과정의 작업</h2>
      <ul className="sem-rail mt-8 md:mt-10">
        {works.map((work) => (
          <li key={work.id} className="w-[58vw] shrink-0 md:w-[300px]">
            <Photo image={work.image} ratio="2 / 3" alt={work.title} />
            <p className="mt-3 text-label font-semibold">{work.title}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
