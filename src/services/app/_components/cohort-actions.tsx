import Link from "next/link";
import { shortDay, type CohortView } from "@/lib/course";

/** 지금 이 기수에 할 수 있는 일 하나. 신청, 대기 신청, 또는 언제 열리는지 안내. */
export function CohortAction({
  cohort,
  className = "sem-btn",
  point = false,
}: {
  cohort: CohortView;
  className?: string;
  point?: boolean;
}) {
  const href = `/checkout/course/${cohort.courseId}?cohort=${cohort.id}`;
  if (cohort.canEnroll)
    return (
      <Link href={href} className={className} data-point={point || undefined}>
        {cohort.name} 수강 신청하기
      </Link>
    );
  if (cohort.canWait)
    return (
      <Link href={href} className={className} data-line>
        {cohort.name} 대기 신청하기
      </Link>
    );
  return (
    <p className="flex min-h-[52px] items-center text-label">
      {cohort.recruit === "upcoming"
        ? `${cohort.name} 모집 시작일 · ${shortDay(cohort.enrollFrom)}`
        : `${cohort.name} 모집 마감`}
    </p>
  );
}
/** 라이브 일정을 휴대폰 캘린더에 담는 파일. 서버가 그때의 날짜로 만들어 보낸다. */
export function CalendarLink({
  cohort,
  start,
}: {
  cohort: CohortView;
  start?: string;
}) {
  const query = start ? `?start=${encodeURIComponent(start)}` : "";
  return (
    // 화면이 아니라 파일을 받는 주소라 <Link> 로 옮겨 가지 않는다.
    // oxlint-disable-next-line custom/no-anchor-tag
    <a href={`/calendar/${cohort.id}${query}`} className="sem-link" download>
      캘린더에 담기
    </a>
  );
}
