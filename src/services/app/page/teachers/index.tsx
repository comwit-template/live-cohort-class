"use client";
import { Suspense } from "react";
import Link from "next/link";
import { ALL_COURSES, useCatalog } from "@/services/app/state/catalog";
import { Photo } from "@/services/app/_components/photo";
import { SiteFooter } from "@/services/app/_components/site-footer";
import { Skeleton } from "@/lib/components/ui/skeleton";

export default function Teachers() {
  return (
    <>
      <main className="sem-wrap pt-12 md:pt-24">
        <h1 className="sem-h1">강사</h1>
        <Suspense fallback={<Skeleton className="mt-12 h-[600px] w-full" />}>
          <TeacherList />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
function TeacherList() {
  const catalog = useCatalog((state) => ({
    teachers: state.instructors.suspend(),
    courses: state.list.suspend(ALL_COURSES),
  }));
  return (
    <ul className="mt-10 space-y-20 md:mt-16 md:space-y-32">
      {catalog.teachers.data.map((teacher, index) => (
        <li
          key={teacher.id}
          id={teacher.id}
          className="grid scroll-mt-8 items-start gap-4 max-md:grid-cols-[min(28vw,16svh)_1fr] md:items-end md:grid-cols-12 md:gap-10"
        >
          <Photo
            image={teacher.image}
            ratio="4 / 5"
            focus="50% 20%"
            eager={index === 0}
            className={
              index % 2
                ? "md:order-2 md:col-span-5 md:col-start-8"
                : "md:col-span-5"
            }
          />
          <div
            className={
              index % 2 ? "md:col-span-6 md:row-start-1" : "md:col-span-6"
            }
          >
            <h2 className="sem-h2">{teacher.name}</h2>
            <p className="mt-2 text-label font-semibold">{teacher.title}</p>
            <p className="sem-prose mt-3 max-md:text-[15px]">{teacher.bio}</p>
            <ul className="mt-6 border-t border-[color:var(--line-strong)]">
              {catalog.courses.data.items
                .filter((course) => course.instructorId === teacher.id)
                .map((course) => (
                  <li
                    key={course.id}
                    className="border-b border-[color:var(--line-strong)]"
                  >
                    <Link
                      href={`/courses/${course.id}`}
                      className="flex min-h-14 items-center justify-between gap-4 text-[18px] font-semibold tracking-[-0.03em]"
                    >
                      {course.title}
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </li>
      ))}
    </ul>
  );
}
