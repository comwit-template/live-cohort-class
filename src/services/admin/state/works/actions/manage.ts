import { action } from "@comwit/state";
import { adminWorks as api } from "@/services/admin/api/works";
import { mutate } from "@/lib/course-state";
import { popup } from "@/lib/popup";
import type { WorkView } from "@/lib/course";
import type { DomainActions, WorkDraft } from "../types";
import { domain, freshDraft } from "../model";
export const manageActions = action<DomainActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    async refresh() {
      await this.model.list.refetch();
    }
    private open(draft: WorkDraft) {
      this.model.draft = draft;
      this.model.error = null;
      this.model.editorOpen = true;
    }
    openNew() {
      const last = Math.max(
        -1,
        ...this.model.list.data.map((work) => work.position),
      );
      this.open(freshDraft(last + 1));
    }
    edit({ id, title, courseId, image, caption, position, visible }: WorkView) {
      this.open({ id, title, courseId, image, caption, position, visible });
    }
    close() {
      if (!this.model.isSaving) this.model.editorOpen = false;
    }
    setDraft(patch: Partial<WorkDraft>) {
      this.model.draft = { ...this.model.draft, ...patch };
    }
    async save() {
      const image = this.model.draft.image;
      if (!image) {
        this.model.error = "작업 사진을 올려주세요.";
        return;
      }
      await mutate(
        this.model,
        async () => {
          await api.save({ ...this.model.draft, image });
          this.model.editorOpen = false;
          await this.refresh();
        },
        "작업을 저장했습니다.",
      );
    }
    async remove(id: string) {
      if (
        !(await popup.confirm({
          title: "작업을 지울까요?",
          description: "벽과 작업 화면에서 사라집니다.",
          destructive: true,
        }))
      )
        return;
      await mutate(
        this.model,
        async () => {
          await api.remove(id);
          await this.refresh();
        },
        "작업을 지웠습니다.",
      );
    }
  }
  return new ManageActions();
});
