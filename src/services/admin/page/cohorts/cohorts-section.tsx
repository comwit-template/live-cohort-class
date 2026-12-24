"use client";
import {
  CopyPlus,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UsersRound,
} from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { Badge } from "@/lib/components/ui/badge";
import { EmptyState } from "@/lib/components/ui/empty-state";
import {
  AdminPage,
  AdminPageHeader,
  AdminSection,
} from "@/services/admin/_components";
import { FilterSelect, IconAction } from "@/services/admin/_components/course";
import { courseText } from "@/lib/ui-text";
import {
  liveHours,
  shortDay,
  weekday,
  type AdminCohortView,
  type CourseSummary,
} from "@/lib/course";
export function CohortsSection(props: {
  cohorts: AdminCohortView[];
  courses: CourseSummary[];
  courseId: string;
  busy: boolean;
  onCourse(id: string): void;
  onRefresh(): void;
  onCreate(): void;
  onEdit(cohort: AdminCohortView): void;
  onCopy(cohort: AdminCohortView): void;
  onWaits(cohort: AdminCohortView): void;
  onRemove(id: string): void;
}) {
  return (
    <AdminPage width="5xl">
      <AdminPageHeader
        title="기수"
        action={
          <div className="flex items-center gap-2">
            <FilterSelect
              label="과정"
              value={props.courseId}
              onChange={props.onCourse}
              options={props.courses.map((course) => ({
                value: course.id,
                label: course.title,
              }))}
            />
            <IconAction
              icon={RefreshCw}
              label={courseText.refresh}
              onClick={props.onRefresh}
            />
            <Button
              size="sm"
              onClick={props.onCreate}
              disabled={!props.courses.length}
            >
              <Plus className="size-4" aria-hidden="true" />
              기수 만들기
            </Button>
          </div>
        }
      />
      <AdminSection title="시작이 늦은 기수부터" flush>
        {props.cohorts.length ? (
          <ul className="divide-y divide-border">
            {props.cohorts.map((cohort) => (
              <li
                key={cohort.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3"
              >
                <div className="min-w-48 flex-1">
                  <p className="flex items-center gap-2 text-body-sm font-semibold">
                    <span className="truncate">
                      {cohort.courseTitle} {cohort.name}
                    </span>
                    <Badge
                      variant={
                        cohort.recruit === "open"
                          ? "success"
                          : cohort.recruit === "full"
                            ? "warning"
                            : "secondary"
                      }
                    >
                      {cohort.recruitLabel}
                    </Badge>
                    {cohort.visible ? null : (
                      <Badge variant="secondary">비공개</Badge>
                    )}
                  </p>
                  <p className="text-caption text-muted-foreground">
                    {shortDay(cohort.startsAt)}–{shortDay(cohort.endsAt)}{" "}
                    {weekday(cohort.startsAt)}{" "}
                    {liveHours(cohort.startsAt, cohort.liveMinutes)} · 모집{" "}
                    {shortDay(cohort.enrollFrom)}–{shortDay(cohort.enrollUntil)}
                  </p>
                </div>
                <p className="w-24 text-right text-body-sm tabular-nums">
                  <strong className="font-semibold">{cohort.taken}</strong> /{" "}
                  {cohort.capacity}명
                </p>
                <Button
                  size="sm"
                  variant={cohort.waiting ? "outline" : "ghost"}
                  onClick={() => props.onWaits(cohort)}
                >
                  <UsersRound className="size-4" aria-hidden="true" />
                  대기 {cohort.waiting}
                </Button>
                <div className="flex shrink-0 gap-1">
                  <IconAction
                    icon={CopyPlus}
                    label={`${cohort.courseTitle} 다음 기수 만들기`}
                    onClick={() => props.onCopy(cohort)}
                    disabled={props.busy}
                  />
                  <IconAction
                    icon={Pencil}
                    label={courseText.edit}
                    onClick={() => props.onEdit(cohort)}
                    disabled={props.busy}
                  />
                  <IconAction
                    icon={Trash2}
                    label="삭제"
                    onClick={() => props.onRemove(cohort.id)}
                    disabled={props.busy || cohort.taken > 0}
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            className="m-4 py-10"
            title={
              props.courses.length
                ? "아직 만든 기수가 없습니다"
                : "기수제 과정이 없습니다. 과정에서 운영 방식을 기수제로 바꿔주세요"
            }
          />
        )}
      </AdminSection>
    </AdminPage>
  );
}
