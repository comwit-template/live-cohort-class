"use client";
import { liveHours, shortDay, weekday, type CohortView } from "@/lib/course";
import { useCatalog } from "@/services/app/state/catalog";
import { CohortChoice } from "@/services/app/_components/cohort-choice";

/** 신청할 기수를 고르고 첫날과 마지막 날을 확인한다. */
export function CohortPicker({
  courseId,
  cohort,
  onChange,
}: {
  courseId: string;
  cohort: CohortView | null;
  onChange(id: string): void;
}) {
  const course = useCatalog((state) => state.detail.load(courseId)).data;
  if (course?.format !== "cohort") return null;
  return (
    <section className="mt-6 md:mt-10">
      <CohortChoice
        cohorts={course.cohorts.filter((item) => item.stage === "before")}
        value={cohort?.id ?? null}
        onChange={onChange}
      />
      {cohort ? (
        <div className="mt-8 flex flex-wrap items-end gap-x-12 gap-y-6">
          <p className="flex items-end gap-4">
            <span
              key={cohort.id}
              className="sem-num tt-swap text-[96px] md:text-[132px]"
            >
              {shortDay(cohort.startsAt)}
              <span className="mx-[0.12em] font-normal">–</span>
              {shortDay(cohort.endsAt)}
            </span>
          </p>
          <p className="text-body leading-relaxed">
            매주 {weekday(cohort.startsAt)}요일{" "}
            {liveHours(cohort.startsAt, cohort.liveMinutes)}
            <br />
            라이브 {cohort.dates.length}번, 정원 {cohort.capacity}명
          </p>
        </div>
      ) : (
        <p className="mt-6 text-body">기수를 골라주세요.</p>
      )}
    </section>
  );
}
