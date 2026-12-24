"use client";

import type { ReactNode } from "react";
import { SiteFooter } from "@/services/app/_components/site-footer";
import { siteText } from "@/lib/ui-text";

export { CourseList } from "./course-list";
export { CourseListSkeleton } from "./skeleton";

// 화면 셸: 제목처럼 데이터가 없는 부분만 둔다. 분야와 목록은 라우트가 `children` 으로 넘기는 Suspense 경계(CourseList) 안에 있다.
export default function Courses({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="sem-wrap pt-12 md:pt-24">
        <h1 className="sem-h1">{siteText.pages["courses"]}</h1>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
