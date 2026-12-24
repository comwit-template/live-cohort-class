"use client";
import { useState } from "react";
import Link from "next/link";
import { sampleCourse } from "@/lib/course-mode";
import type { CohortView } from "@/lib/course";
import { useSemester } from "@/services/app/state/semester";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { ContactFields, emptyContact } from "./contact-fields";

/** 모집이 끝났거나 정원이 찬 기수의 대기 신청. 자리가 나면 운영자가 순서대로 연락한다. */
export function WaitForm({ cohort }: { cohort: CohortView }) {
  const [contact, setContact] = useState(emptyContact);
  const semester = useSemester((state) => ({
    waits: state.waits.load(),
    busy: state.isSaving,
    error: state.error,
    actions: state.actions,
  }));
  const mine = semester.waits.data.find((wait) => wait.cohortId === cohort.id);
  return (
    <section className="mt-12 border-t border-[color:var(--line-strong)] pt-8">
      {mine ? (
        <div role="status">
          <h2 className="sem-h2">대기 신청을 받았어요</h2>
          <p className="sem-prose mt-4">
            {mine.order ? `지금 ${mine.order}번째예요. ` : ""}자리가 나면 남겨
            주신 연락처로 알려 드려요.
          </p>
          <Link href="/account/courses" className="sem-btn mt-6">
            내 학기에서 보기
          </Link>
        </div>
      ) : (
        <>
          <h2 className="sem-h2">
            {cohort.recruit === "full" ? "정원이 찼어요" : "모집이 끝났어요"}
          </h2>
          <p className="sem-prose mt-4 mb-8">
            대기 신청을 남기면 자리가 날 때 순서대로 연락드려요. 결제는 그때
            해요.
          </p>
          <ContactFields
            value={contact}
            onChange={setContact}
            consent="자리 안내에 이름과 연락처를 쓰는 데 동의해요"
          />
          {sampleCourse ? (
            <p className="mt-4 text-body text-soft-foreground">
              견본 학교라 실제로 접수되지 않아요. 이 브라우저에만 남아요.
            </p>
          ) : null}
          {semester.error ? (
            <Alert tone="destructive" className="mt-5 max-w-xl">
              {semester.error}
            </Alert>
          ) : null}
          <Button
            variant="plain"
            size="none"
            className="sem-btn mt-6 max-md:w-full"
            disabled={
              semester.busy ||
              !contact.name.trim() ||
              !contact.email.trim() ||
              !contact.consent
            }
            onClick={() =>
              void semester.actions.join({ cohortId: cohort.id, ...contact })
            }
          >
            {cohort.name} 대기 신청하기
          </Button>
        </>
      )}
    </section>
  );
}
