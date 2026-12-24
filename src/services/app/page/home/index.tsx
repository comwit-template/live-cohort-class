"use client";

import { Suspense } from "react";
import { SiteFooter } from "@/services/app/_components/site-footer";
import { CourseRows } from "./course-rows";
import { SceneSection } from "./scene-section";
import { TeacherRow } from "./teacher-row";
import { TimetableSection } from "./timetable-section";
import { WallHero } from "./wall-hero";

// 첫 화면은 학생 작업이 붙은 벽이고, 비어 있는 가운데 칸이 다음 기수의 자리다.
// 그 아래로 과정, 8주 시간표, 수업 장면, 강사가 이어진다. 벽 사진과 문구는 첫 번째 배너, 수업 장면은 다음 배너에서 온다.
export default function Home() {
  return (
    <main>
      <Suspense fallback={<div className="wall" aria-busy="true" />}>
        <WallHero />
      </Suspense>
      <Suspense fallback={null}>
        <CourseRows />
        <TimetableSection />
        <SceneSection />
        <TeacherRow />
      </Suspense>
      <SiteFooter />
    </main>
  );
}
