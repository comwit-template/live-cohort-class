import { action } from "@comwit/state";
import { mutate } from "@/lib/course-state";
import { popup } from "@/lib/popup";
import { semester as api } from "../../source";
import type { DomainActions } from "../types";
import { domain } from "../model";
export const manageActions = action<DomainActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    async join({ consent, ...input }: Parameters<DomainActions["join"]>[0]) {
      if (!consent) {
        this.model.error = "개인정보 수집에 동의해주세요.";
        return false;
      }
      let joined = false;
      await mutate(this.model, async () => {
        await api.join({ ...input, consent });
        joined = true;
        await this.model.waits.refetch();
      });
      return joined;
    }
    async leave(waitId: string) {
      if (
        !(await popup.confirm({
          title: "대기를 취소할까요?",
          description: "다시 신청하면 맨 뒤에 서게 돼요.",
        }))
      )
        return;
      await mutate(
        this.model,
        async () => {
          await api.leave(waitId);
          await this.model.waits.refetch();
        },
        "대기를 취소했어요.",
      );
    }
    clearError() {
      this.model.error = null;
    }
  }
  return new ManageActions();
});
