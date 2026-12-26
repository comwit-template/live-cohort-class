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
          <h2 className="sem-h2">
            {sampleCourse ? "대기 신청 체험" : "대기 신청 접수 완료"}
          </h2>
          <p className="sem-prose mt-4">
            {sampleCourse
              ? "이 브라우저에만 저장했습니다. 실제 접수나 안내 발송은 없습니다."
              : "빈자리가 생기면 대기 순서에 따라 입력한 연락처로 안내합니다."}
          </p>
          {mine.order ? (
            <p className="mt-3">
              {sampleCourse ? "체험 순번" : "대기 순번"} {mine.order}번
            </p>
          ) : null}
          <Link href="/account/courses" className="sem-btn mt-6">
            내 학기에서 보기
          </Link>
        </div>
      ) : (
        <>
          <h2 className="sem-h2">{cohort.recruitLabel} · 대기 신청</h2>
          {sampleCourse ? (
            <p className="sem-prose mt-4">
              연락처 없이 대기 순번 확인과 취소를 체험할 수 있습니다. 이
              브라우저에만 저장하며 실제 접수, 결제, 안내 발송은 없습니다.
            </p>
          ) : (
            <>
              <p className="sem-prose mt-4 mb-8">
                빈자리가 생기면 대기 순서에 따라 연락드립니다. 안내를 받은 뒤
                기한 내에 수강 신청을 마쳐야 합니다.
              </p>
              <ContactFields
                value={contact}
                onChange={setContact}
                consent="빈자리 안내를 위한 이름과 연락처 수집·이용에 동의합니다."
              />
            </>
          )}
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
              (!sampleCourse &&
                (!contact.name.trim() ||
                  !contact.email.trim() ||
                  !contact.consent))
            }
            onClick={() =>
              void semester.actions.join({ cohortId: cohort.id, ...contact })
            }
          >
            {cohort.name}{" "}
            {sampleCourse ? "대기 신청 체험하기" : "대기 신청하기"}
          </Button>
        </>
      )}
    </section>
  );
}
