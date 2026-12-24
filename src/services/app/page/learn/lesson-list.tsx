"use client";

import Link from "next/link";
import type { SectionView, LessonProgressView } from "@/services/app/state/enrollments";

/**
 * 교실의 주차 목록. 상태를 읽지 않는 순수 섹션이다. 한 주에 레슨이 여럿이면 보고 있는 주만 펼친다.
 * 레슨 전환은 Link(`/learn/[courseId]/[lessonId]`)로 하고 저장은 부모(index)가 레슨 바뀔 때 처리한다.
 */
export function LessonList({
  courseId,
  sections,
  progress,
  currentId,
}: {
  courseId: string;
  sections: SectionView[];
  progress: LessonProgressView[];
  currentId: string | null;
}) {
  const completed = new Set(
    progress.filter((entry) => entry.completed).map((entry) => entry.lessonId),
  );
  return (
    <nav aria-label="주차 목록">
      <ol className="border-b border-[color:var(--line-strong)]">
        {sections.map((section, index) => {
          const [first] = section.lessons;
          const active = section.lessons.some((lesson) => lesson.id === currentId);
          const done =
            section.lessons.length > 0 &&
            section.lessons.every((lesson) => completed.has(lesson.id));
          return (
            <li key={section.id} className="border-t border-[color:var(--line-strong)]">
              <Link
                href={first ? `/learn/${courseId}/${first.id}` : `/learn/${courseId}`}
                aria-current={active ? "page" : undefined}
                className="flex min-h-14 items-center gap-4 py-2 aria-[current]:font-bold"
              >
                <span className="sem-num w-7 text-[30px]">{index + 1}</span>
                <span className="min-w-0 flex-1 text-body">{section.title}</span>
                {active ? (
                  <span className="size-2.5 rounded-full bg-point" aria-label="지금 보는 주" />
                ) : done ? (
                  <span className="text-body-sm">마침</span>
                ) : null}
              </Link>
              {section.lessons.length > 1 && active ? (
                <ol className="pb-3 pl-11">
                  {section.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/learn/${courseId}/${lesson.id}`}
                        aria-current={lesson.id === currentId ? "page" : undefined}
                        className="flex min-h-11 items-center justify-between text-body aria-[current]:font-semibold"
                      >
                        {lesson.title}
                        <span className="text-body-sm">
                          {completed.has(lesson.id) ? "마침" : lesson.durationLabel}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
