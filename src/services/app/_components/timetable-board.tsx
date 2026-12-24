"use client";
import { useState } from "react";
import type { CourseSummary } from "@/lib/course";
import { ChoiceRow } from "./choice-row";
import { CourseTimetable } from "./course-timetable";

/** 과정과 기수를 골라 보는 시간표. 홈과 시간표 화면이 함께 쓴다. */
export function TimetableBoard({
  courses,
  first,
  onChange,
}: {
  courses: CourseSummary[];
  first?: string | null;
  onChange?(courseId: string): void;
}) {
  const [picked, setPicked] = useState(first);
  const course = courses.find((item) => item.id === picked) ?? courses[0];
  return (
    <>
      <ChoiceRow label="과정" selected={course.id} className="mb-3">
        {courses.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === course.id}
            onClick={() => {
              setPicked(item.id);
              onChange?.(item.id);
            }}
          >
            {item.title}
          </button>
        ))}
      </ChoiceRow>
      <CourseTimetable key={course.id} course={course} />
    </>
  );
}
