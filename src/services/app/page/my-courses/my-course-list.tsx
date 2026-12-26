"use client";
import { sampleCourse } from "@/lib/course-mode";

import Link from "next/link";
import { siteText } from "@/lib/ui-text";
import { useSemester } from "@/services/app/state/semester";
import { MyCourseListSkeleton } from "./skeleton";
import { OtherCourses } from "./other-courses";
import { SemesterBoard } from "./semester-board";
import { WaitList } from "./wait-list";

// 읽는 상태: useSemester list(.suspend), waits(.load). 로그인하지 않았으면 API 가 거부하고 (app)/account/error.tsx 가 로그인 안내를 그린다.
// 신청한 기수의 시간표가 그대로 내 학기가 되고, 이번 주가 맨 앞에 온다.
export function MyCourseList() {
  const semester = useSemester((state) => ({
    list: sampleCourse ? state.list.load() : state.list.suspend(),
    waits: state.waits.load(),
    busy: state.isSaving,
    actions: state.actions,
  }));
  if (semester.list.isLoading) return <MyCourseListSkeleton />;
  // 진행 중인 것, 곧 시작할 것, 끝난 것 순서다.
  const rank = { running: 0, before: 1, ended: 2 };
  const semesters = [...semester.list.data].sort(
    (a, b) =>
      rank[a.cohort.stage] - rank[b.cohort.stage] ||
      a.cohort.startsAt.localeCompare(b.cohort.startsAt),
  );
  const empty =
    !semesters.length &&
    semester.waits.isSuccess &&
    !semester.waits.data.length;
  return (
    <>
      <h1 className={empty ? "sem-h1" : "sr-only"}>
        {siteText.pages["my-courses"]}
      </h1>
      {empty ? (
        <div className="mt-6">
          <p className="sem-prose">
            아직 신청한 과정이 없습니다.
          </p>
          <Link href="/courses" className="sem-btn mt-8">
            과정 보기
          </Link>
        </div>
      ) : null}
      <div className="space-y-28">
        {semesters.map((item) => (
          <SemesterBoard key={item.enrollmentId} semester={item} />
        ))}
      </div>
      <WaitList
        waits={semester.waits.data}
        busy={semester.busy}
        onLeave={(id) => void semester.actions.leave(id)}
      />
      <OtherCourses />
    </>
  );
}
