"use client";
import { ALL_COURSES, useCatalog } from "@/services/app/state/catalog";
import { TimetableBoard } from "@/services/app/_components/timetable-board";
import { nextOpening } from "./next-opening";

export function TimetableSection() {
  const courses = useCatalog((state) =>
    state.list.suspend(ALL_COURSES),
  ).data.items.filter((course) => course.cohorts.length);
  if (!courses.length) return null;
  return (
    <section className="sem-wrap pt-32 md:pt-72">
      <h2 className="sem-h2">8주 시간표</h2>
      <div className="mt-8 md:mt-10">
        <TimetableBoard
          courses={courses}
          first={nextOpening(courses)?.course.id}
        />
      </div>
    </section>
  );
}
