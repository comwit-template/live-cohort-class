/**
 * 기수제 규칙. 화면, 견본, 서버가 같은 함수를 쓴다.
 * 모집 기간은 한국 날짜(YYYY-MM-DD)다. 첫날 0시에 열고 마지막 날이 끝나는 밤 12시에 닫는다.
 */
import type { CohortView } from "./types";

const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;
const KST = 9 * HOUR;

/** 한국 시간으로 본 날짜. 서버가 어느 시간대에 있어도 같다. */
export const kstDay = (time: Date | number) =>
  new Date(Number(time) + KST).toISOString().slice(0, 10);
/** 폼의 datetime-local 값처럼 시간대가 없는 문자열은 한국 시간으로 읽는다. */
export const kstTime = (value: string) =>
  new Date(
    /T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(value) ? `${value}+09:00` : value,
  );
/** 한국 날짜의 0시. */
export const kstMidnight = (day: string) => new Date(`${day}T00:00:00+09:00`);

/** 주차별 라이브 시각. 첫 라이브에서 7일씩 더하고, 쉬는 날에 걸리면 그 주를 건너뛴다. */
export function weekStarts(
  first: Date,
  weeks: number,
  skipDates: string[] = [],
) {
  const skip = new Set(skipDates);
  const dates: Date[] = [];
  for (let time = first.getTime(); dates.length < weeks; time += 7 * DAY)
    // 첫 라이브는 운영자가 정한 날이라 건너뛰지 않는다.
    if (!dates.length || !skip.has(kstDay(time))) dates.push(new Date(time));
  return dates;
}

/**
 * 환불에서 셈할 주. 결제할 때 아직 끝나지 않은 라이브만 센다. 시작한 뒤에 자리를 받아 들어온 사람에게
 * 듣지 못한 주의 값을 받지 않기 위해서다. 출석과 관계없이 `until` 까지 라이브가 끝난 주를 지난 주로 본다.
 */
export function weeksToRefund(
  cohort: Pick<CohortRules, "startsAt" | "weeks" | "liveMinutes" | "skipDates">,
  paidAt: Date,
  until: Date,
) {
  const ends = weekStarts(cohort.startsAt, cohort.weeks, cohort.skipDates).map(
    (start) => start.getTime() + cohort.liveMinutes * 60_000,
  );
  const left = ends.filter((end) => end > paidAt.getTime());
  return {
    total: left.length,
    used: left.filter((end) => end <= until.getTime()).length,
  };
}

export type RecruitState = "upcoming" | "open" | "full" | "closed";
export type CohortStage = "before" | "running" | "ended";
export type CohortRules = {
  startsAt: Date;
  weeks: number;
  liveMinutes: number;
  skipDates: string[];
  enrollFrom: string;
  enrollUntil: string;
  capacity: number;
};
/** 자리를 쓰는 것: 수강 중인 사람, 결제 중인 주문, 대기자에게 내준 자리. */
export type CohortSeats = { taken: number; waiting: number };

/** 지금 신청할 수 있는지, 대기할 수 있는지를 한 곳에서 정한다. */
export function cohortStatus(
  cohort: CohortRules,
  seats: CohortSeats,
  now: Date | number = Date.now(),
) {
  const time = Number(now);
  const today = kstDay(time);
  const dates = weekStarts(cohort.startsAt, cohort.weeks, cohort.skipDates);
  const last = dates.at(-1) ?? cohort.startsAt;
  const endsAt = new Date(last.getTime() + cohort.liveMinutes * 60_000);
  const stage: CohortStage =
    time < cohort.startsAt.getTime()
      ? "before"
      : time < endsAt.getTime()
        ? "running"
        : "ended";
  const remaining = Math.max(0, cohort.capacity - seats.taken);
  const recruit: RecruitState =
    today < cohort.enrollFrom
      ? "upcoming"
      : today > cohort.enrollUntil || stage !== "before"
        ? "closed"
        : // 기다리는 사람이 있으면 빈자리는 그 사람 몫이다. 운영자가 자리를 내준다.
          remaining === 0 || seats.waiting > 0
          ? "full"
          : "open";
  return {
    stage,
    recruit,
    remaining,
    endsAt,
    dates,
    canEnroll: recruit === "open",
    canWait: stage === "before" && (recruit === "full" || recruit === "closed"),
  };
}

const recruitLabels: Record<RecruitState, string> = {
  upcoming: "모집 예정",
  open: "모집 중",
  full: "정원 마감",
  closed: "모집 마감",
};
const stageLabels = { running: "진행 중", ended: "종료" } as const;

/** 화면에 나가는 기수. 서버와 견본이 같은 모양으로 보낸다. */
export function cohortView(
  cohort: CohortRules & { id: string; courseId: string; name: string },
  seats: CohortSeats,
  now: Date | number = Date.now(),
): CohortView {
  const status = cohortStatus(cohort, seats, now);
  return {
    id: cohort.id,
    courseId: cohort.courseId,
    name: cohort.name,
    startsAt: cohort.startsAt.toISOString(),
    endsAt: status.endsAt.toISOString(),
    dates: status.dates.map((date) => date.toISOString()),
    skipDates: cohort.skipDates,
    liveMinutes: cohort.liveMinutes,
    enrollFrom: cohort.enrollFrom,
    enrollUntil: cohort.enrollUntil,
    capacity: cohort.capacity,
    remaining: status.remaining,
    recruit: status.recruit,
    recruitLabel:
      status.stage === "before"
        ? recruitLabels[status.recruit]
        : stageLabels[status.stage],
    stage: status.stage,
    canEnroll: status.canEnroll,
    canWait: status.canWait,
    currentWeek: currentWeek(status.dates, now),
  };
}
/** 화면이 먼저 고를 기수. 모집 중 → 대기 가능 → 모집 예정 → 진행 중 → 가장 최근 순서다. */
export const pickCohort = <
  T extends Pick<CohortView, "canEnroll" | "canWait" | "recruit" | "stage">,
>(
  cohorts: T[],
): T | null =>
  cohorts.find((cohort) => cohort.canEnroll) ??
  cohorts.find((cohort) => cohort.canWait) ??
  cohorts.find((cohort) => cohort.recruit === "upcoming") ??
  cohorts.findLast((cohort) => cohort.stage === "running") ??
  cohorts.at(-1) ??
  null;

/**
 * 이번 주. 라이브가 있는 날 0시(한국 시간)부터 다음 라이브 날 0시까지를 그 주로 본다. 라이브가 끝나도 과제가 남기 때문이다.
 * 시작 전이면 0, 모두 끝났으면 주 수보다 1 큰 값이다.
 */
export function currentWeek(dates: Date[], now: Date | number = Date.now()) {
  const today = kstDay(now);
  if (!dates.length || today < kstDay(dates[0])) return 0;
  if (today >= kstDay(dates[dates.length - 1].getTime() + 7 * DAY))
    return dates.length + 1;
  return dates.filter((date) => kstDay(date) <= today).length;
}

/** 이번 주를 맨 앞에 두고 남은 주, 지난 주 순서로 늘어놓는다. 시작 전이나 끝난 뒤에는 1주부터다. */
export function fromThisWeek<T extends { number: number }>(
  weeks: T[],
  current: number,
) {
  if (current < 1 || current > weeks.length) return weeks;
  return [
    ...weeks.filter((week) => week.number >= current),
    ...weeks.filter((week) => week.number < current),
  ];
}

const parts = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    ...options,
  }).format(date);
/** 3.17 */
export const shortDay = (date: Date | string) => {
  const [, month, day] = (
    typeof date === "string" && date.length === 10
      ? date
      : kstDay(new Date(date).getTime())
  ).split("-");
  return `${Number(month)}.${Number(day)}`;
};
/** 화 */
export const weekday = (date: Date | string) =>
  parts(new Date(date), { weekday: "short" });
/** 20:00 */
export const clock = (date: Date | string) =>
  new Date(new Date(date).getTime() + KST).toISOString().slice(11, 16);
/** 20:00–22:00 */
export const liveHours = (date: Date | string, minutes: number) =>
  `${clock(date)}–${clock(new Date(new Date(date).getTime() + minutes * 60_000))}`;
/** 오늘부터 며칠 남았는지(한국 날짜). */
export const daysUntil = (
  date: Date | string,
  now: Date | number = Date.now(),
) =>
  Math.round(
    (kstMidnight(kstDay(new Date(date).getTime())).getTime() -
      kstMidnight(kstDay(now)).getTime()) /
      DAY,
  );
