import { weekStarts } from "./cohort";

const escape = (text: string) =>
  text
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll(/\r?\n/g, "\\n");
const utc = (date: Date) => date.toISOString().replaceAll(/[-:]|\.\d{3}/g, "");
/** 한 줄은 75바이트까지다. 한글이 잘리지 않게 글자 단위로 접는다. */
function fold(line: string) {
  const encoder = new TextEncoder();
  const lines = [""];
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 74) {
      lines.push(" ");
      bytes = 1;
    }
    lines[lines.length - 1] += char;
    bytes += size;
  }
  return lines.join("\r\n");
}

/** 한 기수의 라이브 일정. 같은 파일을 다시 담아도 겹치지 않게 UID 를 기수와 주차로 만든다. */
export function cohortCalendar(input: {
  school: string;
  courseTitle: string;
  cohort: {
    id: string;
    name: string;
    startsAt: string | Date;
    skipDates: string[];
    liveMinutes: number;
  };
  weeks: { title: string; assignment: string; supplies: string }[];
  url: string;
  now?: Date;
}) {
  const { cohort, weeks } = input;
  const dates = weekStarts(
    new Date(cohort.startsAt),
    weeks.length,
    cohort.skipDates,
  );
  const events = weeks.flatMap((week, index) => [
    "BEGIN:VEVENT",
    `UID:${cohort.id}-${index + 1}@semester`,
    `DTSTAMP:${utc(input.now ?? new Date())}`,
    `DTSTART:${utc(dates[index])}`,
    `DTEND:${utc(new Date(dates[index].getTime() + cohort.liveMinutes * 60_000))}`,
    `SUMMARY:${escape(`${input.courseTitle} ${index + 1}주 ${week.title}`)}`,
    `DESCRIPTION:${escape(
      [
        week.assignment && `과제: ${week.assignment}`,
        week.supplies && `준비물: ${week.supplies}`,
        `접속: ${input.url}`,
      ]
        .filter(Boolean)
        .join("\n"),
    )}`,
    `URL:${input.url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escape(input.courseTitle)}`,
    "TRIGGER:-PT30M",
    "END:VALARM",
    "END:VEVENT",
  ]);
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      `PRODID:-//${escape(input.school)}//KO`,
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${escape(`${input.courseTitle} ${cohort.name}`)}`,
      "X-WR-TIMEZONE:Asia/Seoul",
      ...events,
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}
