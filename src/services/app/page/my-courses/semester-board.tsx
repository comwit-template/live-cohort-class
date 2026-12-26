"use client";
import Link from "next/link";
import {
  daysUntil,
  fromThisWeek,
  liveHours,
  shortDay,
  weekday,
  type SemesterView,
} from "@/lib/course";
import { sampleCourse } from "@/lib/course-mode";
import { CalendarLink } from "@/services/app/_components/cohort-actions";
import { WeekRows } from "@/services/app/_components/week-rows";

/** 한 과정의 내 학기. 이번 주를 크게 보여 주고 남은 주, 지난 주를 이어 둔다. */
export function SemesterBoard({ semester }: { semester: SemesterView }) {
  const { cohort, course } = semester;
  const ordered = fromThisWeek(semester.weeks, cohort.currentWeek);
  const ended =
    cohort.stage === "ended" && cohort.currentWeek > semester.weeks.length;
  const week = ended ? null : ordered[0];
  const rest = ended ? semester.weeks : ordered.slice(1);
  const left = week ? daysUntil(week.startsAt) : 0;
  const learn = (lessonId: string | null) =>
    lessonId ? `/learn/${course.id}/${lessonId}` : `/learn/${course.id}`;
  return (
    <section aria-label={`${course.title} ${cohort.name}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-8">
        <p className="text-[17px] font-semibold tracking-[-0.03em]">
          {course.title} {cohort.name}
          {course.instructorName ? (
            <span className="ml-3 font-normal">{course.instructorName}</span>
          ) : null}
        </p>
        <CalendarLink
          cohort={cohort}
          start={sampleCourse ? cohort.startsAt : undefined}
        />
      </div>
      {week ? (
        <div className="mt-3 grid gap-x-14 gap-y-8 border-t-2 border-foreground pt-7 lg:grid-cols-[auto_minmax(0,1fr)] lg:pt-10">
          <div>
            <p className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.03em]">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full bg-point"
              />
              {cohort.currentWeek
                ? `이번 주 · ${week.number}주차`
                : `개강까지 ${left}일`}
            </p>
            <time
              dateTime={week.startsAt}
              className="sem-num mt-6 block text-[148px] md:text-[240px]"
            >
              {shortDay(week.startsAt)}
            </time>
            <p className="mt-5 text-[17px] font-semibold tracking-[-0.03em]">
              {weekday(week.startsAt)}요일{" "}
              {liveHours(week.startsAt, cohort.liveMinutes)}
            </p>
          </div>
          <div className="flex flex-col lg:pt-9">
            <h2 className="sem-h2 text-balance">{week.title}</h2>
            <dl className="mt-6 grid grid-cols-[64px_1fr] gap-x-4 gap-y-3 text-[17px] leading-relaxed">
              <dt className="font-semibold">과제</dt>
              <dd>{week.assignment || "없음"}</dd>
              <dt className="font-semibold">준비물</dt>
              <dd>{week.supplies || "없음"}</dd>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3 max-md:flex-col lg:mt-auto">
              {semester.liveUrl ? (
                // 저장할 때 https 주소만 받는 바깥 주소다.
                // oxlint-disable-next-line custom/no-anchor-tag
                <a
                  href={semester.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="sem-btn"
                >
                  실시간 수업 입장
                </a>
              ) : null}
              <Link
                href={learn(week.lessonId)}
                className="sem-btn"
                data-line={semester.liveUrl ? true : undefined}
              >
                {week.number}주차 교실 열기
              </Link>
            </div>
            {semester.liveUrl ? null : (
              <p className="mt-4 text-body text-soft-foreground">
                {sampleCourse
                  ? "수강 신청 체험 중입니다. 실제 등록이나 결제 없이 주차별 자료를 볼 수 있습니다."
                  : "아직 실시간 수업 접속 링크가 없습니다."}
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="sem-h2 mt-3 border-t-2 border-foreground pt-8">
          {semester.weeks.length}주 수업이 끝났습니다
        </p>
      )}
      <div className="mt-14">
        <WeekRows
          cohort={cohort}
          weeks={rest}
          extra={(row) =>
            row.number < cohort.currentWeek ? (
              <Link
                href={learn(semester.weeks[row.number - 1].lessonId)}
                className="sem-link text-label"
              >
                {semester.weeks[row.number - 1].completed
                  ? "수업 자료 · 완료"
                  : "수업 자료 및 다시 보기"}
              </Link>
            ) : null
          }
        />
      </div>
    </section>
  );
}
