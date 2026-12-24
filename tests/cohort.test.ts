import { expect, it } from "vitest";
import {
  cohortCalendar,
  cohortSchema,
  cohortStatus,
  cohortView,
  currentWeek,
  daysUntil,
  fromThisWeek,
  pickCohort,
  weekStarts,
} from "@/lib/course";
import { sampleCohorts, sampleData } from "@/lib/sample-course";
import { realDates } from "@/lib/sample-course/cohorts";

const at = (text: string) => new Date(`${text}+09:00`);
const cohort = {
  startsAt: at("2027-03-09T20:00:00"),
  weeks: 8,
  liveMinutes: 120,
  skipDates: [],
  enrollFrom: "2027-02-01",
  enrollUntil: "2027-03-05",
  capacity: 2,
};
const empty = { taken: 0, waiting: 0 };
const recruit = (now: string, seats = empty) =>
  cohortStatus(cohort, seats, at(now)).recruit;

it("opens at midnight and closes when the last day ends, in Korean time", () => {
  expect(recruit("2027-01-31T23:59:59")).toBe("upcoming");
  expect(recruit("2027-02-01T00:00:00")).toBe("open");
  expect(recruit("2027-03-05T23:59:59")).toBe("open");
  expect(recruit("2027-03-06T00:00:00")).toBe("closed");
  // 같은 순간을 UTC 로 적어도 같다. 한국의 3월 6일 0시는 UTC 로 3월 5일 15시다.
  expect(cohortStatus(cohort, empty, new Date("2027-03-05T14:59:59Z")).canEnroll).toBe(true);
  expect(cohortStatus(cohort, empty, new Date("2027-03-05T15:00:00Z")).canEnroll).toBe(false);
});

it("fills up at capacity and keeps a freed seat for people who wait", () => {
  expect(recruit("2027-02-10T12:00:00", { taken: 1, waiting: 0 })).toBe("open");
  expect(recruit("2027-02-10T12:00:00", { taken: 2, waiting: 0 })).toBe("full");
  expect(recruit("2027-02-10T12:00:00", { taken: 1, waiting: 1 })).toBe("full");
  const full = cohortStatus(cohort, { taken: 3, waiting: 0 }, at("2027-02-10T12:00:00"));
  expect(full).toMatchObject({ remaining: 0, canEnroll: false, canWait: true });
  // 모집이 끝나도 시작 전까지는 대기할 수 있고, 시작한 뒤에는 할 수 없다.
  expect(cohortStatus(cohort, empty, at("2027-03-08T12:00:00")).canWait).toBe(true);
  expect(cohortStatus(cohort, empty, at("2027-03-09T20:00:00"))).toMatchObject({
    stage: "running",
    canEnroll: false,
    canWait: false,
  });
});

it("skips the weeks of days off and moves the rest by a week", () => {
  const days = weekStarts(cohort.startsAt, 4, ["2027-03-16", "2027-03-18"]).map((date) =>
    date.toISOString(),
  );
  expect(days).toEqual([
    "2027-03-09T11:00:00.000Z",
    "2027-03-23T11:00:00.000Z",
    "2027-03-30T11:00:00.000Z",
    "2027-04-06T11:00:00.000Z",
  ]);
  // 새벽 라이브도 한국 날짜로 건너뛴다(UTC 로는 하루 전이다).
  expect(weekStarts(at("2027-03-09T07:00:00"), 2, ["2027-03-16"])[1]).toEqual(
    at("2027-03-23T07:00:00"),
  );
});

it("keeps this week until the day of the next live and puts it first", () => {
  const dates = weekStarts(cohort.startsAt, 8);
  expect(currentWeek(dates, at("2027-03-08T23:59:59"))).toBe(0);
  expect(currentWeek(dates, at("2027-03-09T00:00:00"))).toBe(1);
  expect(currentWeek(dates, at("2027-03-15T23:59:59"))).toBe(1);
  expect(currentWeek(dates, at("2027-03-16T00:00:00"))).toBe(2);
  expect(currentWeek(dates, at("2027-05-03T23:59:59"))).toBe(8);
  expect(currentWeek(dates, at("2027-05-04T00:00:00"))).toBe(9);
  const weeks = dates.map((_, index) => ({ number: index + 1 }));
  expect(fromThisWeek(weeks, 3).map((week) => week.number)).toEqual([3, 4, 5, 6, 7, 8, 1, 2]);
  expect(fromThisWeek(weeks, 0)).toEqual(weeks);
  expect(daysUntil(cohort.startsAt, at("2027-03-08T23:59:00"))).toBe(1);
});

it("refuses a cohort whose recruiting ends after the first live or before it opens", () => {
  const input = {
    courseId: "0190a8a0-0000-7000-8000-000000000001",
    name: "4기",
    startsAt: "2027-03-09T07:00",
    enrollFrom: "2027-02-01",
    enrollUntil: "2027-03-09",
    capacity: 16,
  };
  expect(cohortSchema.safeParse(input).success).toBe(true);
  expect(cohortSchema.safeParse({ ...input, enrollUntil: "2027-03-10" }).success).toBe(false);
  expect(cohortSchema.safeParse({ ...input, enrollUntil: "2027-01-31" }).success).toBe(false);
  expect(cohortSchema.safeParse({ ...input, capacity: 0 }).success).toBe(false);
  expect(cohortSchema.safeParse({ ...input, liveUrl: "javascript:alert(1)" }).success).toBe(false);
});

it("writes a calendar file phones can read", () => {
  const file = cohortCalendar({
    school: "SEMESTER",
    courseTitle: "포스터, 스튜디오",
    cohort: { ...cohort, id: "c1", name: "4기", skipDates: ["2027-03-16"] },
    weeks: [
      { title: "한 문장 고르기", assignment: "문장 세 개; 손바닥만 하게 그려 오기", supplies: "A4 종이 열 장, 굵은 펜" },
      { title: "크기만으로 말하기", assignment: "", supplies: "" },
    ],
    url: "https://school.example/account/courses",
    now: new Date("2027-01-01T00:00:00Z"),
  });
  const lines = file.split("\r\n");
  expect(lines[0]).toBe("BEGIN:VCALENDAR");
  expect(file.endsWith("END:VCALENDAR\r\n")).toBe(true);
  expect(lines.every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true);
  const unfolded = file.replaceAll("\r\n ", "");
  expect(unfolded.match(/BEGIN:VEVENT/g)).toHaveLength(2);
  expect(unfolded).toContain("DTSTART:20270309T110000Z\r\nDTEND:20270309T130000Z");
  expect(unfolded).toContain("DTSTART:20270323T110000Z");
  expect(unfolded).toContain("SUMMARY:포스터\\, 스튜디오 1주 한 문장 고르기");
  expect(unfolded).toContain("과제: 문장 세 개\\; 손바닥만 하게 그려 오기\\n준비물: A4 종이 열 장\\, 굵은 펜");
  // 다시 받아도 같은 일정으로 알아보게 UID 가 같다.
  expect(unfolded).toContain("UID:c1-1@semester");
});

it("gives every sample cohort a course, its weeks and a recruiting period that fits", () => {
  for (const item of sampleCohorts()) {
    const course = sampleData.courses.find((entry) => entry.id === item.courseId)!;
    const view = cohortView(item, empty);
    expect(view.dates, item.id).toHaveLength(course.sections.length);
    expect(item.enrollFrom <= item.enrollUntil, item.id).toBe(true);
    expect(item.enrollUntil <= view.startsAt.slice(0, 10), item.id).toBe(true);
  }
});

// 견본은 언제 열어 보아도 신청할 수 있는 기수, 대기할 수 있는 기수, 진행 중인 기수가 있어야 한다.
// 학교의 실제 날짜를 적은 뒤에는 보지 않는다.
it.skipIf(realDates).each([
  "2026-12-24T18:00:00",
  "2027-01-03T23:59:59",
  "2027-01-04T00:00:00",
  "2027-02-28T09:00:00",
  "2028-02-29T00:30:00",
])("shows open, waiting and running sample cohorts on %s", (day) => {
  const now = at(day).getTime();
  const views = sampleCohorts(now).map((item) => cohortView(item, empty, now));
  for (const course of sampleData.courses)
    expect(views.some((view) => view.courseId === course.id), course.id).toBe(true);
  expect(views.some((view) => view.canEnroll)).toBe(true);
  expect(views.some((view) => view.canWait)).toBe(true);
  expect(views.some((view) => view.stage === "running")).toBe(true);
  const open = views.find((view) => view.canEnroll)!;
  expect(pickCohort(views.filter((view) => view.courseId === open.courseId))?.canEnroll).toBe(true);
});
