import { action } from "@comwit/state";
import { adminCohorts as api } from "@/services/admin/api/cohorts";
import { mutate } from "@/lib/course-state";
import { popup } from "@/lib/popup";
import {
  clock,
  kstDay,
  type AdminCohortView,
  type CohortInput,
} from "@/lib/course";
import type { DomainActions } from "../types";
import { domain, freshDraft } from "../model";
const DAY = 24 * 60 * 60_000;
const localTime = (time: number) => `${kstDay(time)}T${clock(new Date(time))}`;
const toDraft = (cohort: AdminCohortView): CohortInput => ({
  id: cohort.id,
  courseId: cohort.courseId,
  name: cohort.name,
  startsAt: localTime(Date.parse(cohort.startsAt)),
  skipDates: [...cohort.skipDates],
  enrollFrom: cohort.enrollFrom,
  enrollUntil: cohort.enrollUntil,
  capacity: cohort.capacity,
  liveUrl: cohort.liveUrl,
  visible: cohort.visible,
});
export const manageActions = action<DomainActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    async refresh() {
      await Promise.all([
        this.model.list.refetch(),
        this.model.courses.refetch(),
      ]);
    }
    setCourse(courseId: string) {
      this.model.courseId = courseId;
    }
    private open(draft: CohortInput) {
      this.model.draft = draft;
      this.model.error = null;
      this.model.editorOpen = true;
    }
    openNew() {
      this.open(
        freshDraft(this.model.courseId || this.model.courses.data[0]?.id),
      );
    }
    edit(cohort: AdminCohortView) {
      this.open(toDraft(cohort));
    }
    copy(cohort: AdminCohortView) {
      // 앞 기수가 끝난 다음 주 같은 요일에 시작하고, 모집 기간은 시작일에서 같은 간격으로 둔다.
      const last = Date.parse(cohort.dates.at(-1) ?? cohort.startsAt);
      const shift = last + 7 * DAY - Date.parse(cohort.startsAt);
      const move = (day: string) =>
        kstDay(Date.parse(`${day}T00:00:00+09:00`) + shift);
      const { id: _id, ...draft } = toDraft(cohort);
      this.open({
        ...draft,
        name: cohort.name.replace(/\d+/, (number) =>
          String(Number(number) + 1),
        ),
        startsAt: localTime(Date.parse(cohort.startsAt) + shift),
        skipDates: [],
        enrollFrom: move(cohort.enrollFrom),
        enrollUntil: move(cohort.enrollUntil),
      });
    }
    close() {
      if (!this.model.isSaving) this.model.editorOpen = false;
    }
    setDraft(patch: Partial<CohortInput>) {
      this.model.draft = { ...this.model.draft, ...patch };
    }
    async save() {
      await mutate(
        this.model,
        async () => {
          await api.save(this.model.draft);
          this.model.editorOpen = false;
          await this.model.list.refetch();
        },
        "기수를 저장했습니다.",
      );
    }
    async remove(id: string) {
      if (
        !(await popup.confirm({
          title: "기수를 지울까요?",
          description: "시간표에서 사라지고 대기 신청도 모두 취소됩니다.",
          destructive: true,
        }))
      )
        return;
      await mutate(
        this.model,
        async () => {
          await api.remove(id);
          await this.model.list.refetch();
        },
        "기수를 지웠습니다.",
      );
    }
    openWaits(cohort: AdminCohortView | null) {
      this.model.error = null;
      this.model.waitsFor = cohort;
    }
    private async refreshWaits() {
      await Promise.all([
        this.model.waits.refetch(),
        this.model.list.refetch(),
      ]);
      // 창 위쪽의 남은 자리도 함께 바뀐다.
      const id = this.model.waitsFor?.id;
      this.model.waitsFor =
        this.model.list.data.find((item) => item.id === id) ?? null;
    }
    async offer(waitId: string) {
      await mutate(
        this.model,
        async () => {
          await api.offer({ waitId, hours: 48 });
          await this.refreshWaits();
        },
        "48시간 동안 이 사람만 신청할 수 있습니다. 연락해 알려주세요.",
      );
    }
    async cancelWait(waitId: string) {
      await mutate(
        this.model,
        async () => {
          await api.cancelWait(waitId);
          await this.refreshWaits();
        },
        "대기를 취소했습니다.",
      );
    }
  }
  return new ManageActions();
});
