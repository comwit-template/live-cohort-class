import {
  cohortView,
  kstDay,
  kstMidnight,
  type CohortRules,
  type CohortSeats,
} from "@/lib/course";
import { courses } from "./items";

const DAY = 24 * 60 * 60_000;

/**
 * 견본 기수. 언제 열어 보아도 모집 중인 기수가 있도록 이번 주 월요일(한국 시간)을 기준으로 센다.
 * 학교에 맞게 바꿀 때는 `start` 에 "2027-03-09T20:00+09:00", 모집 기간에 "2027-02-01"처럼 실제 날짜를 적는다.
 */
type SampleCohort = {
  course: string;
  /** 주소와 달력에 쓰는 번호 */
  number: number;
  /** 월요일에서 며칠 뒤인지, 또는 실제 시각 */
  start: number | string;
  /** 한국 시각. start 가 숫자일 때 쓴다. */
  time?: string;
  /** 월요일에서 며칠 뒤인지, 또는 실제 날짜. 마지막 날도 신청할 수 있다. */
  enroll: [from: number | string, until: number | string];
  capacity: number;
  /** 라이브를 쉬는 날(실제 날짜). 그 주를 건너뛴다. */
  skip?: string[];
};
const plan: SampleCohort[] = [
  {
    course: "poster",
    number: 3,
    start: -27,
    time: "20:00",
    enroll: [-60, -31],
    capacity: 16,
  },
  {
    course: "poster",
    number: 4,
    start: 22,
    time: "20:00",
    enroll: [-14, 18],
    capacity: 16,
  },
  {
    course: "poster",
    number: 5,
    start: 99,
    time: "20:00",
    enroll: [64, 95],
    capacity: 16,
  },
  // 모집은 끝났지만 시작 전이라 대기 신청을 받는다.
  {
    course: "typography",
    number: 6,
    start: 10,
    time: "20:00",
    enroll: [-30, -1],
    capacity: 18,
  },
  {
    course: "typography",
    number: 7,
    start: 73,
    time: "20:00",
    enroll: [38, 69],
    capacity: 18,
  },
  {
    course: "editorial",
    number: 2,
    start: 33,
    time: "10:00",
    enroll: [-7, 28],
    capacity: 12,
  },
  {
    course: "identity",
    number: 1,
    start: 44,
    time: "19:30",
    enroll: [0, 39],
    capacity: 14,
  },
];

/** 학교의 실제 날짜를 적었는지. 하나라도 적으면 "언제나 모집 중"을 보는 테스트를 건너뛴다. */
export const realDates = plan.some((item) => typeof item.start === "string");

export type SampleCohortRules = CohortRules & {
  id: string;
  courseId: string;
  name: string;
};
export function sampleCohorts(now = Date.now()): SampleCohortRules[] {
  // 1970-01-01 은 목요일이라 나흘을 밀면 월요일이 7일의 시작이 된다.
  const today = kstMidnight(kstDay(now)).getTime() + 9 * 60 * 60_000;
  const monday = today - ((today / DAY + 3) % 7) * DAY;
  const day = (value: number | string) =>
    typeof value === "string"
      ? value
      : new Date(monday + value * DAY).toISOString().slice(0, 10);
  return plan.map((item) => {
    const course = courses.find((entry) => entry.id === item.course)!;
    return {
      id: `${item.course}-${item.number}`,
      courseId: item.course,
      name: `${item.number}기`,
      startsAt: new Date(
        typeof item.start === "string"
          ? item.start
          : `${day(item.start)}T${item.time}:00+09:00`,
      ),
      weeks: course.sections.length,
      liveMinutes: course.liveMinutes,
      skipDates: item.skip ?? [],
      enrollFrom: day(item.enroll[0]),
      enrollUntil: day(item.enroll[1]),
      capacity: item.capacity,
    };
  });
}
export const sampleSeats: CohortSeats = { taken: 0, waiting: 0 };
/** 신청 수를 지어내지 않는다. 견본에서는 정원만 보여 주고 자리는 늘 비어 있다. */
export const sampleCohortViews = (courseId: string, now = Date.now()) =>
  sampleCohorts(now)
    .filter((cohort) => cohort.courseId === courseId)
    .map((cohort) => cohortView(cohort, sampleSeats, now));
