"use client";
import { sampleCourse } from "@/lib/course-mode";
import Link from "next/link";
import { useEnrollments } from "@/services/app/state/enrollments";

/** 기수 없이 언제든 듣는 과정과 받은 수료증. 없으면 아무것도 그리지 않는다. */
export function OtherCourses() {
  const enrollments = useEnrollments((state) =>
    sampleCourse ? state.list.load({ page: 1 }) : state.list.suspend({ page: 1 }),
  ).data.items;
  const shown = enrollments.filter(
    (item) => !item.cohortId || item.certificateId,
  );
  if (!shown.length) return null;
  return (
    <section className="pt-20">
      <h2 className="text-[26px] font-bold tracking-[-0.04em]">
        교실과 수료증
      </h2>
      <ul className="mt-5">
        {shown.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center gap-x-6 border-t border-[color:var(--line-strong)] py-4"
          >
            <p className="min-w-52 flex-1 text-[18px] font-semibold tracking-[-0.03em]">
              {item.courseTitle} {item.cohortName}
            </p>
            <Link href={`/learn/${item.courseId}`} className="sem-link">
              교실
            </Link>
            {item.certificateId ? (
              <Link
                href={`/account/certificates/${item.certificateId}`}
                className="sem-link"
              >
                수료증
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
