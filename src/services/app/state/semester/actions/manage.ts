import { sampleCourse } from "@/lib/course-mode";
import { action } from "@comwit/state";
import { mutate } from "@/lib/course-state";
import { popup } from "@/lib/popup";
import { semester as api, previewWait } from "../../source";
import type { DomainActions } from "../types";
import { domain } from "../model";
export const manageActions = action<DomainActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    async join({ consent, ...input }: Parameters<DomainActions["join"]>[0]) {
      const join =
        previewWait?.bind(null, { cohortId: input.cohortId }) ??
        (consent ? () => api.join({ ...input, consent }) : null);
      if (!join) {
        this.model.error = "개인정보 수집에 동의해 주세요.";
        return false;
      }
      let joined = false;
      await mutate(this.model, async () => {
        await join();
        joined = true;
        await this.model.waits.refetch();
      });
      return joined;
    }
    async leave(waitId: string) {
      if (
        !(await popup.confirm({
          title: "대기 신청을 취소할까요?",
          description: sampleCourse
            ? "이 브라우저에서 대기 내역을 삭제합니다."
            : "다시 신청하면 대기 순번이 맨 뒤로 바뀝니다.",
        }))
      )
        return;
      await mutate(
        this.model,
        async () => {
          await api.leave(waitId);
          await this.model.waits.refetch();
        },
        "대기 신청을 취소했습니다.",
      );
    }
    clearError() {
      this.model.error = null;
    }
  }
  return new ManageActions();
});
