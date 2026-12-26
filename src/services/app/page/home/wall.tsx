"use client";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@comwit/ui/icons";
import { Button } from "@/lib/components/ui/button";
import {
  liveHours,
  shortDay,
  weekday,
  type BannerView,
  type CohortView,
  type CourseSummary,
  type WorkView,
} from "@/lib/course";

const COLUMNS = 5;
const CELLS = COLUMNS * 3;
const BLANK = Math.floor(CELLS / 2);
/** 바뀌는 순서. 빈칸 옆에서 시작해 바깥으로 간다. */
const ORDER = [6, 8, 1, 13, 2, 12, 3, 11, 5, 9, 7, 0, 14, 4, 10];
const TAPES: CSSProperties[] = [
  { top: -13, left: -20, transform: "rotate(-38deg)" },
  { top: -12, right: -20, transform: "rotate(41deg)" },
  { bottom: -13, left: -20, transform: "rotate(36deg)" },
  { bottom: -12, right: -21, transform: "rotate(-43deg)" },
];

/** 1.5 처럼 짧은 날짜는 크게, 12.28 처럼 긴 날짜는 칸에 맞게 줄인다. */
const fit = (day: string) =>
  ({
    "--fit": day.length < 4 ? 1 : day.length < 5 ? 0.86 : 0.68,
  }) as CSSProperties;

type Hung = { slots: number[]; spare: number[]; last: number | null };
const hang = (count: number): Hung => ({
  slots: Array.from({ length: CELLS }, (_, cell) =>
    count ? (cell > BLANK ? cell - 1 : cell) % count : -1,
  ),
  spare: Array.from(
    { length: Math.max(0, count - (CELLS - 1)) },
    (_, i) => CELLS - 1 + i,
  ),
  last: null,
});
/** 포스터 한 장을 떼고 다음 장을 붙인다. 남는 작업이 없으면 옆 칸의 작업과 자리를 바꾼다. */
function swap(hung: Hung, step: number, count: number): Hung {
  const cells = ORDER.filter((cell) => cell !== BLANK);
  const cell = cells[step % cells.length];
  const slots = [...hung.slots];
  const [incoming = (slots[cell] + 1) % count, ...rest] = hung.spare;
  const spare = hung.spare.length ? [...rest, slots[cell]] : [];
  slots[cell] = incoming;
  return { slots, spare, last: cell };
}

export function Wall({
  banner,
  works,
  next,
}: {
  banner: BannerView | null;
  works: WorkView[];
  next: { course: CourseSummary; cohort: CohortView } | null;
}) {
  // 뒤로 넘기면 붙였던 순서를 그대로 되돌린다.
  const [history, setHistory] = useState<Hung[]>(() => [hang(works.length)]);
  const hung = history[history.length - 1];
  const start = useRef<{ x: number; y: number } | null>(null);
  const step = (direction: 1 | -1) =>
    setHistory((past) =>
      direction < 0
        ? past.length > 1
          ? past.slice(0, -1)
          : past
        : works.length
          ? [
              ...past,
              swap(past[past.length - 1], past.length - 1, works.length),
            ].slice(-60)
          : past,
    );
  const latest = hung.last === null ? null : works[hung.slots[hung.last]];

  return (
    <section aria-label="포스터 전시">
      <div
        className="wall"
        style={{ background: banner?.color || undefined }}
        onPointerDown={(event) => {
          start.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const from = start.current;
          start.current = null;
          if (!from) return;
          const x = event.clientX - from.x;
          if (
            Math.abs(x) > 40 &&
            Math.abs(x) > Math.abs(event.clientY - from.y)
          )
            step(x < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        {banner ? <WallPhoto banner={banner} /> : null}
        <div className="wall-grid" aria-hidden="true">
          {hung.slots.map((index, cell) =>
            cell === BLANK ? (
              <span key={cell} />
            ) : (
              <span
                key={cell}
                className={works[index] ? "wall-poster" : undefined}
              >
                {works[index] ? (
                  <img
                    key={works[index].id}
                    data-new={cell === hung.last || undefined}
                    src={works[index].image.url}
                    width={works[index].image.width}
                    height={works[index].image.height}
                    alt=""
                    draggable={false}
                  />
                ) : null}
              </span>
            ),
          )}
        </div>
        {banner ? <WallPhoto banner={banner} light /> : null}
        <div className="wall-blank">
          {TAPES.map((style, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="wall-tape"
              style={style}
            />
          ))}
          {next ? (
            <>
              <p className="line-clamp-2 text-[18px] font-bold leading-tight tracking-[-0.035em] md:text-[22px]">
                {next.course.title} {next.cohort.name}
              </p>
              <p className="mt-1 line-clamp-3 text-[14px] leading-snug break-keep md:text-[16px]">
                {next.course.summary}
              </p>
              <p className="my-auto py-1">
                <time
                  dateTime={next.cohort.startsAt}
                  className="sem-num block"
                  style={fit(shortDay(next.cohort.startsAt))}
                >
                  {shortDay(next.cohort.startsAt)}
                </time>
                <span className="mt-2 block text-[14px] font-semibold md:text-[16px]">
                  개강 · 매주 {weekday(next.cohort.startsAt)}요일{" "}
                  {liveHours(next.cohort.startsAt, next.cohort.liveMinutes)}
                </span>
                <span className="mt-1 block text-[16px] font-bold md:text-[19px]">
                  {next.cohort.dates.length}주 수강료 {next.course.priceLabel}
                </span>
              </p>
              <Link
                href={`/schedule?course=${next.course.id}`}
                className="sem-link self-start text-[14px] md:text-[16px]"
              >
                {next.cohort.dates.length}주 수업 내용 보기
              </Link>
              <Link
                href={
                  next.cohort.canEnroll || next.cohort.canWait
                    ? `/checkout/course/${next.course.id}?cohort=${next.cohort.id}`
                    : `/courses/${next.course.id}`
                }
                className="sem-btn"
                data-point
              >
                {next.cohort.canEnroll
                  ? "수강 신청하기"
                  : next.cohort.canWait
                    ? "대기 신청하기"
                    : "과정 보기"}
              </Link>
            </>
          ) : (
            <Link href="/courses" className="sem-btn" data-point>
              과정 보기
            </Link>
          )}
        </div>
      </div>
      <div className="wall-foot">
        <h1 aria-live="polite">
          {latest ? (
            <>
              {latest.title}
              {latest.courseTitle ? (
                <span className="ml-3 font-normal text-soft-foreground">
                  {latest.courseTitle}
                </span>
              ) : null}
            </>
          ) : (
            banner?.headline
          )}
        </h1>
        <div className="flex">
          <Button
            variant="plain"
            size="none"
            className="grid size-12 place-items-center disabled:opacity-30"
            aria-label="앞 포스터로"
            disabled={history.length < 2}
            onClick={() => step(-1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="plain"
            size="none"
            className="grid size-12 place-items-center"
            aria-label="다음 포스터 붙이기"
            onClick={() => step(1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </div>
    </section>
  );
}

/** 벽 사진. `light` 는 같은 사진을 포스터 위에 곱해 창에서 들어온 빛이 종이에도 지나가게 한다. */
function WallPhoto({
  banner,
  light = false,
}: {
  banner: BannerView;
  light?: boolean;
}) {
  return (
    <picture className={light ? "wall-light" : undefined}>
      {banner.mobileImage ? (
        <source media="(max-width: 767px)" srcSet={banner.mobileImage.url} />
      ) : null}
      <img
        src={banner.image.url}
        width={banner.image.width}
        height={banner.image.height}
        alt=""
        draggable={false}
        fetchPriority={light ? undefined : "high"}
      />
    </picture>
  );
}
