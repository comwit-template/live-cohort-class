"use client";
import { useAdminCohorts } from "@/services/admin/state/cohorts";
import { QueryMessage } from "@/services/admin/_components/course";
import { CohortsSection } from "./cohorts-section";
import { CohortEditor } from "./cohort-editor";
import { WaitsDialog } from "./waits-dialog";
export function CohortsContent() {
  const cohorts = useAdminCohorts((s) => ({
    list: s.list.load(),
    courses: s.courses.load(),
    waits: s.waitsFor ? s.waits.load(s.waitsFor.id) : s.waits,
    waitsFor: s.waitsFor,
    courseId: s.courseId,
    draft: s.draft,
    editorOpen: s.editorOpen,
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  return (
    <>
      <QueryMessage
        isError={cohorts.list.isError}
        isLoading={cohorts.list.isLoading}
        error={cohorts.list.error}
        onRetry={() => void cohorts.actions.refresh()}
      >
        <CohortsSection
          cohorts={cohorts.list.data.filter(
            (cohort) =>
              !cohorts.courseId || cohort.courseId === cohorts.courseId,
          )}
          courses={cohorts.courses.data}
          courseId={cohorts.courseId}
          busy={cohorts.busy}
          onCourse={cohorts.actions.setCourse}
          onRefresh={() => void cohorts.actions.refresh()}
          onCreate={cohorts.actions.openNew}
          onEdit={cohorts.actions.edit}
          onCopy={cohorts.actions.copy}
          onWaits={cohorts.actions.openWaits}
          onRemove={(id) => void cohorts.actions.remove(id)}
        />
      </QueryMessage>
      <CohortEditor
        key={cohorts.draft.id ?? "new"}
        open={cohorts.editorOpen}
        draft={cohorts.draft}
        courses={cohorts.courses.data}
        busy={cohorts.busy}
        error={cohorts.error}
        onChange={cohorts.actions.setDraft}
        onSave={() => void cohorts.actions.save()}
        onClose={cohorts.actions.close}
      />
      <WaitsDialog
        cohort={cohorts.waitsFor}
        waits={cohorts.waits.data}
        loading={cohorts.waits.isLoading}
        busy={cohorts.busy}
        error={cohorts.error}
        onOffer={(id) => void cohorts.actions.offer(id)}
        onCancel={(id) => void cohorts.actions.cancelWait(id)}
        onClose={() => cohorts.actions.openWaits(null)}
      />
    </>
  );
}
