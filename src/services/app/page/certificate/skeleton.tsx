"use client";

import { Skeleton } from "@/lib/components/ui/skeleton";
import { siteText } from "@/lib/ui-text";

/** 수료증 라우트의 Suspense fallback. Certificate 와 같은 자리(제목·정보 표·돌아가기)로 그린다. 순수 UI. */
export function CertificateSkeleton() {
  return (
    <main aria-busy="true" className="sem-wrap pt-12 pb-32 md:pt-24">
      <h1 className="sem-h2 text-balance">
        {siteText.pages["certificate"]}
      </h1>
      <div className="mt-8 space-y-2">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-5 w-1/2" />
        ))}
      </div>
      <Skeleton className="mt-8 h-4 w-20" />
    </main>
  );
}
