"use client";

import type { ReactNode } from "react";
import { SiteFooter } from "@/services/app/_components/site-footer";

export { MyCourseList } from "./my-course-list";
export { MyCourseListSkeleton } from "./skeleton";

// 내 학기. 제목은 첫 과정의 이번 주가 대신하므로 셸은 자리만 잡는다.
export default function MyCourses({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="sem-wrap pt-8 md:pt-16">{children}</main>
      <SiteFooter />
    </>
  );
}
