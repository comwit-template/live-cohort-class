import Link from "next/link";
import { siteInfo } from "@/lib/site-info";
import { sampleCourse } from "@/lib/course-mode";

/** 운영자 정보. 내용은 `src/lib/site-info.ts` 에서 고친다. */
export function SiteFooter() {
  return (
    <footer className="sem-footer sem-wrap">
      <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4">
        <p className="text-[11px] font-semibold tracking-[0.62em]">
          {siteInfo.name}
        </p>
        <nav aria-label="아래쪽 메뉴" className="flex flex-wrap gap-x-6">
          {[
            ["/courses", "과정"],
            ["/schedule", "시간표"],
            ["/works", "작업"],
            ["/teachers", "강사"],
            ["/notices", "공지"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="inline-flex min-h-11 items-center"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="mt-6">
        {siteInfo.company} · 대표 {siteInfo.owner} · 사업자등록번호{" "}
        {siteInfo.businessNumber} · 통신판매업 {siteInfo.mailOrderNumber}
        <br />
        {[siteInfo.address, siteInfo.hours, siteInfo.phone, siteInfo.email]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {sampleCourse && (
        <p className="mt-3">
          견본 학교예요. 신청해도 실제로 등록되거나 결제되지 않아요.
        </p>
      )}
    </footer>
  );
}
