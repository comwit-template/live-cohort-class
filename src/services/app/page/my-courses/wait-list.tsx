"use client";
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
        기다리는 기수
      </h2>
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
                {shortDay(wait.startsAt)} 시작,{" "}
                {wait.offerExpiresLabel
                  ? `자리가 났어요. ${wait.offerExpiresLabel}까지 신청할 수 있어요.`
                  : wait.order
                    ? `${wait.order}번째로 기다리는 중`
                    : wait.statusLabel}
              </p>
            </div>
            {wait.offerExpiresLabel ? (
              <Link
                href={`/checkout/course/${wait.courseId}?cohort=${wait.cohortId}`}
                className="sem-btn"
              >
                신청하기
              </Link>
            ) : null}
            <Button
              variant="plain"
              size="none"
              className="sem-link"
              disabled={busy}
              onClick={() => onLeave(wait.id)}
            >
              대기 취소
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
