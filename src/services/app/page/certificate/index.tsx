"use client";

import Link from "next/link";
import { useEnrollments } from "@/services/app/state/enrollments";
import { siteInfo } from "@/lib/site-info";
import { siteText, courseText } from "@/lib/ui-text";

export { CertificateSkeleton } from "./skeleton";

// 빈 깡통. 파생 프로젝트에서 섹션 파일로 나눠 채운다(page.ai.md).
// 읽는 상태: useEnrollments certificate(.suspend(certificateId)). 로그인 필요(본인 수료증만) —
// 첫 응답 전에는 라우트의 CertificateSkeleton, 캐시 없이 받은 거부는 (app)/account/error.tsx.
export default function Certificate({ certificateId }: { certificateId: string }) {
  const enrollments = useEnrollments((state) => ({
    certificate: state.certificate.suspend(certificateId),
  }));
  const query = enrollments.certificate;
  const certificate = query.data;
  return (
    <main className="sem-wrap pt-12 pb-32 md:pt-24">
      <h1 className="sem-h2 text-balance">
        {siteText.pages["certificate"]}
      </h1>
      {query.isError ? (
        <p className="mt-8 text-body text-destructive">
          {query.error}{" "}
          <Link href="/login" className="underline">
            {siteText.pages["login"]}
          </Link>
        </p>
      ) : !certificate ? (
        <p className="mt-8 text-body text-muted-foreground">{courseText.empty}</p>
      ) : (
        <article className="mt-10 flex aspect-[2/3] w-full max-w-[520px] flex-col bg-white p-8 shadow-[0_18px_30px_-18px_rgb(0_0_0/0.5)] md:p-12">
          <p className="text-[11px] font-semibold tracking-[0.62em]">{siteInfo.name}</p>
          <p className="mt-auto text-[17px]">{certificate.userName}</p>
          <h2 className="sem-h2 mt-3 text-balance">{certificate.courseTitle}</h2>
          <p className="mt-6 text-body leading-relaxed text-soft-foreground">
            위 과정을 모두 마쳤습니다.
          </p>
          <dl className="mt-10 grid grid-cols-[72px_1fr] gap-y-1 border-t border-foreground pt-5 text-body-sm">
            <dt>강사</dt>
            <dd>{certificate.instructorName ?? ""}</dd>
            <dt>발급일</dt>
            <dd>{certificate.issuedLabel}</dd>
            <dt>번호</dt>
            <dd>{certificate.number}</dd>
          </dl>
        </article>
      )}
      <p className="mt-8 text-body-sm">
        <Link href="/account/courses" className="underline">
          {siteText.pages["my-courses"]}
        </Link>
      </p>
    </main>
  );
}
