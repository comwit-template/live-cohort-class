"use client";
import { ALL_COURSES, useCatalog } from "@/services/app/state/catalog";
import { CourseCard } from "@/services/app/_components/course-card";

export function CourseRows() {
  const courses = useCatalog((state) => state.list.suspend(ALL_COURSES)).data
    .items;
  if (!courses.length) return null;
  return (
    <section className="sem-wrap pt-24 md:pt-36">
      <h2 className="sem-h2">이번 학기 과정</h2>
      <ul className="mt-10 grid gap-x-10 gap-y-20 md:mt-14 md:grid-cols-2">
        {courses.slice(0, 6).map((course, index) => (
          // 벽에 붙인 종이처럼 오른쪽 열을 조금 내려 건다.
          <li
            key={course.id}
            className={index % 2 ? "md:mt-28 md:-mb-28" : undefined}
          >
            <CourseCard course={course} />
          </li>
        ))}
      </ul>
    </section>
  );
}
