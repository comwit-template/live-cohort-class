"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEnrollments } from "@/services/app/state/enrollments";
import { sampleCourse } from "@/lib/course-mode";
import { siteText } from "@/lib/ui-text";
import { Button } from "@/lib/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import { LessonPlayer } from "./lesson-player";
import { LessonList } from "./lesson-list";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { sectionMarkdown } from "@/lib/markdown-content";
import { QnaPanel } from "./qna-panel";
import { ReviewForm } from "./review-form";
import { cn } from "@/lib/utils/cn";
import { LearnSkeleton } from "./skeleton";

export { LearnSkeleton } from "./skeleton";

// 강의실. 파생 프로젝트는 구성을 바꿔도 저장 흐름은 유지한다(page.ai.md).
// 읽는 상태: useEnrollments player(.load(courseId)), error. 액션: saveProgress.
// 현재 레슨 = URL lessonId ?? 이어보기(lastLessonId) ?? 첫 레슨. URL 에 레슨이 없으면 router.replace 로 맞춘다.
// 진도 저장: 재생 중 10초마다 + 일시정지·종료(completed)·레슨 전환·탭 숨김(visibilitychange). 결과로 목록 체크·진도율·수료증 링크가 바로 바뀐다.
const SAVE_INTERVAL_MS = 10_000;
const RATES = ["0.75", "1", "1.25", "1.5", "2"] as const;

export default function Learn({
  courseId,
  lessonId,
}: {
  courseId: string;
  lessonId?: string;
}) {
  const router = useRouter();
  const [rate, setRate] = useState("1");
  const enrollments = useEnrollments((state) => ({
    player: state.player.load(courseId),
    error: state.error,
    actions: state.actions,
  }));
  const player = enrollments.player.data;
  const lessons = player ? player.sections.flatMap((section) => section.lessons) : [];
  const requestedId =
    lessonId && lessons.some((lesson) => lesson.id === lessonId) ? lessonId : null;
  const resumeId =
    player?.lastLessonId && lessons.some((lesson) => lesson.id === player.lastLessonId)
      ? player.lastLessonId
      : (lessons[0]?.id ?? null);
  const currentId = requestedId ?? resumeId;
  const index = lessons.findIndex((lesson) => lesson.id === currentId);
  const lesson = index >= 0 ? lessons[index] : null;
  const previous = index > 0 ? lessons[index - 1] : null;
  const next = index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null;
  const entry = player?.progress.find((p) => p.lessonId === currentId) ?? null;
  // 완료한 레슨은 처음부터, 아니면 이어서.
  const startAt = entry && !entry.completed ? entry.positionSeconds : 0;

  // URL 에 레슨이 없거나(이어보기) 사라진 레슨이면 실제 레슨 주소로 바꾼다.
  useEffect(() => {
    if (!player || !currentId || currentId === lessonId) return;
    router.replace(`/learn/${courseId}/${currentId}`);
  }, [player, currentId, lessonId, courseId, router]);

  // 저장 스로틀 상태는 ref 로 둔다 — visibilitychange·레슨 전환 cleanup 이 오래된 클로저를 보지 않도록.
  const positionRef = useRef(0);
  const dirtyRef = useRef(false);
  const lastSavedRef = useRef(0);
  const lessonRef = useRef<string | null>(null);
  const actionsRef = useRef(enrollments.actions);
  useEffect(() => {
    actionsRef.current = enrollments.actions;
  }, [enrollments.actions]);
  const save = useCallback((completed = false) => {
    const id = lessonRef.current;
    if (!id) return;
    if (!dirtyRef.current && !completed) return;
    dirtyRef.current = false;
    lastSavedRef.current = Date.now();
    void actionsRef.current.saveProgress({
      lessonId: id,
      positionSeconds: positionRef.current,
      completed,
    });
  }, []);

  // 레슨이 바뀌면 이전 레슨 위치를 저장하고 ref 를 초기화한다.
  const lessonKey = lesson?.id ?? null;
  useEffect(() => {
    lessonRef.current = lessonKey;
    positionRef.current = 0;
    dirtyRef.current = false;
    lastSavedRef.current = Date.now();
    return () => save();
  }, [lessonKey, save]);

  // 탭을 숨기거나 떠날 때(beforeunload 대신 visibilitychange) 저장.
  useEffect(() => {
    const handler = () => {
      if (document.visibilityState === "hidden") save();
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [save]);

  const onProgress = (position: number) => {
    positionRef.current = Math.max(positionRef.current, position);
    dirtyRef.current = true;
    if (Date.now() - lastSavedRef.current >= SAVE_INTERVAL_MS) save();
  };
  const onPause = (position: number) => {
    positionRef.current = Math.max(positionRef.current, position);
    dirtyRef.current = true;
    save();
  };
  const onEnded = (position: number) => {
    positionRef.current = Math.max(positionRef.current, position);
    dirtyRef.current = true;
    save(true);
  };

  if (enrollments.player.isError)
    return (
      <main className="sem-wrap pt-12 pb-32 md:pt-24">
        <h1 className="sem-h2 text-balance">{siteText.pages["learn"]}</h1>
        <p className="sem-prose mt-5">{enrollments.player.error}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/courses/${courseId}`} className="sem-btn">
            과정 보기
          </Link>
          {sampleCourse ? null : (
            <Link href="/login" className="sem-btn" data-line>
              {siteText.pages["login"]}
            </Link>
          )}
        </div>
      </main>
    );
  if (enrollments.player.isLoading || !player) return <LearnSkeleton />;

  const sectionIndex = player.sections.findIndex(
    (section) => section.id === lesson?.sectionId,
  );
  const section = player.sections[sectionIndex] ?? null;
  return (
    <main className="sem-wrap pt-8 pb-28 md:pt-14">
      <div className="flex flex-wrap items-center justify-between gap-x-8">
        <Link href="/account/courses" className="sem-link">
          {siteText.pages["my-courses"]}
        </Link>
        <p className="text-label">
          {player.course.title} {player.completedLessons}/{player.lessonCount} 마침
          {player.certificateId ? (
            <Link
              href={`/account/certificates/${player.certificateId}`}
              className="sem-link ml-4"
            >
              {siteText.pages["certificate"]}
            </Link>
          ) : null}
        </p>
      </div>
      {enrollments.error ? (
        <p className="mt-1 text-body-sm text-destructive">{enrollments.error}</p>
      ) : null}

      {lesson && section ? (
        <div className="mt-4 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <h1 className="sem-h2 flex flex-wrap items-baseline gap-x-4">
              <span className="sem-num text-[1.5em]">{sectionIndex + 1}</span>
              {section.title}
            </h1>
            <div className="mt-6">
              {lesson.video ? (
                <LessonPlayer
                  key={lesson.id}
                  video={lesson.video}
                  startAt={startAt}
                  playbackRate={Number(rate)}
                  onProgress={onProgress}
                  onPause={onPause}
                  onEnded={onEnded}
                />
              ) : (
                <p className="flex aspect-video w-full items-end bg-[#17181a] p-6 text-[17px] text-white md:p-10 md:text-[20px]">
                  {sampleCourse
                    ? "녹화 영상은 없습니다. 아래에서 수업 자료와 과제를 확인할 수 있습니다."
                    : "아직 등록한 녹화 영상이 없습니다."}
                </p>
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {lesson.video ? (
                <Select value={rate} onValueChange={setRate}>
                  <SelectTrigger aria-label="재생 속도">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RATES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {value}x
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Button
                  variant="plain"
                  size="none"
                  className="sem-btn"
                  disabled={entry?.completed}
                  onClick={() => onEnded(0)}
                >
                  {entry?.completed ? "이번 주 학습 완료" : "이번 주 마치기"}
                </Button>
              )}
              <span className="grow" />
              {previous ? (
                <Link href={`/learn/${courseId}/${previous.id}`} className="sem-link px-2">
                  이전
                </Link>
              ) : null}
              {next ? (
                <Link href={`/learn/${courseId}/${next.id}`} className="sem-link px-2">
                  다음
                </Link>
              ) : null}
            </div>

            <dl className="mt-10 grid grid-cols-[64px_1fr] gap-x-4 gap-y-3 border-t border-[color:var(--line-strong)] pt-6 text-[17px] leading-relaxed">
              {section.assignment ? (
                <>
                  <dt className="font-semibold">과제</dt>
                  <dd>{section.assignment}</dd>
                </>
              ) : null}
              {section.supplies ? (
                <>
                  <dt className="font-semibold">준비물</dt>
                  <dd>{section.supplies}</dd>
                </>
              ) : null}
            </dl>
            {lesson.content ? (
              <MarkdownViewer
                value={lesson.content}
                className={cn("mt-6 max-w-[38em] text-[17px] leading-[1.75]", sectionMarkdown)}
              />
            ) : null}
            <div className="mt-20 space-y-20">
              <QnaPanel courseId={courseId} lessonId={lesson.id} />
              <ReviewForm courseId={courseId} />
            </div>
          </div>
          <aside>
            <LessonList
              courseId={courseId}
              sections={player.sections}
              progress={player.progress}
              currentId={currentId}
            />
          </aside>
        </div>
      ) : (
        <p className="mt-10 text-body">아직 수업 자료가 없습니다.</p>
      )}
    </main>
  );
}
