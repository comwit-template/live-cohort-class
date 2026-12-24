"use client";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { EmptyState } from "@/lib/components/ui/empty-state";
import {
  AdminPage,
  AdminPageHeader,
  AdminSection,
} from "@/services/admin/_components";
import { IconAction, QueryMessage } from "@/services/admin/_components/course";
import { useAdminWorks } from "@/services/admin/state/works";
import { courseText } from "@/lib/ui-text";
import { WorkEditor } from "./work-editor";
export function WorksContent() {
  const works = useAdminWorks((s) => ({
    list: s.list.load(),
    courses: s.courses.load(),
    draft: s.draft,
    editorOpen: s.editorOpen,
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  return (
    <>
      <QueryMessage
        isError={works.list.isError}
        isLoading={works.list.isLoading}
        error={works.list.error}
        onRetry={() => void works.actions.refresh()}
      >
        <AdminPage width="5xl">
          <AdminPageHeader
            title="학생 작업"
            action={
              <div className="flex items-center gap-2">
                <IconAction
                  icon={RefreshCw}
                  label={courseText.refresh}
                  onClick={() => void works.actions.refresh()}
                />
                <Button size="sm" onClick={works.actions.openNew}>
                  <Plus className="size-4" aria-hidden="true" />
                  작업 올리기
                </Button>
              </div>
            }
          />
          <AdminSection title="벽에 붙는 순서">
            {works.list.data.length ? (
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                {works.list.data.map((work) => (
                  <li
                    key={work.id}
                    className={work.visible ? "" : "opacity-50"}
                  >
                    <img
                      src={work.image.thumb ?? work.image.url}
                      width={work.image.width}
                      height={work.image.height}
                      loading="lazy"
                      decoding="async"
                      alt=""
                      className="aspect-[2/3] w-full bg-secondary object-cover"
                    />
                    <div className="mt-1 flex items-center gap-1">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-body-sm font-semibold">
                          {work.title}
                        </p>
                        <p className="truncate text-caption text-muted-foreground">
                          {work.visible
                            ? (work.courseTitle ?? "과정 없음")
                            : "숨김"}
                        </p>
                      </div>
                      <IconAction
                        icon={Pencil}
                        label={`${work.title} 수정`}
                        onClick={() => works.actions.edit(work)}
                        disabled={works.busy}
                      />
                      <IconAction
                        icon={Trash2}
                        label={`${work.title} 삭제`}
                        onClick={() => void works.actions.remove(work.id)}
                        disabled={works.busy}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState className="py-10" title="올린 작업이 없습니다" />
            )}
          </AdminSection>
        </AdminPage>
      </QueryMessage>
      <WorkEditor
        key={works.draft.id ?? "new"}
        open={works.editorOpen}
        draft={works.draft}
        courses={works.courses.data}
        busy={works.busy}
        error={works.error}
        onChange={works.actions.setDraft}
        onSave={() => void works.actions.save()}
        onClose={works.actions.close}
      />
    </>
  );
}
