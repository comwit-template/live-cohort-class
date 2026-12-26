"use client";
import { sampleCourse } from "@/lib/course-mode";
import Link from "next/link";
import { Button } from "@/lib/components/ui/button";
import { shortDay, type WaitView } from "@/lib/course";

export function WaitList({
  waits,
  busy,
  onLeave,
}: {
  waits: WaitView[];
  busy: boolean;
  onLeave(id: string): void;
}) {
  if (!waits.length) return null;
  return (
    <section className="pt-20">
      <h2 className="text-[26px] font-bold tracking-[-0.04em]">
        대기 신청 내역
      </h2>
      {sampleCourse && (
        <p className="mt-2 text-body">
          이 브라우저에서만 확인할 수 있습니다. 실제 대기 명단에는 오르지
          않습니다.
        </p>
      )}
      <ul className="mt-5">
        {waits.map((wait) => (
          <li
            key={wait.id}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[color:var(--line-strong)] py-5"
          >
            <div className="min-w-52 flex-1">
              <p className="text-[18px] font-semibold tracking-[-0.03em]">
                {wait.courseTitle} {wait.cohortName}
              </p>
              <p className="mt-1 text-body text-soft-foreground">
                {shortDay(wait.startsAt)} 개강 ·{" "}
                {wait.offerExpiresLabel
                  ? `${wait.offerExpiresLabel}까지 수강 신청 가능`
                  : wait.order
                    ? `${sampleCourse ? "체험 순번" : "대기 순번"} ${wait.order}번`
                    : wait.statusLabel}
              </p>
            </div>
            {wait.offerExpiresLabel ? (
              <Link
                href={`/checkout/course/${wait.courseId}?cohort=${wait.cohortId}`}
                className="sem-btn"
              >
                수강 신청하기
              </Link>
            ) : null}
            <Button
              variant="plain"
              size="none"
              className="sem-link"
              disabled={busy}
              onClick={() => onLeave(wait.id)}
            >
              대기 신청 취소
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
