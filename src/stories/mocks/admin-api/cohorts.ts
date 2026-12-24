import type { AdminCohortsAPI } from "@/services/admin/api/cohorts";
import { cohortView, kstTime } from "@/lib/course";
import { findItem, mockApi } from "../runtime";
export const adminCohorts = {
  findAll: mockApi<AdminCohortsAPI["findAll"]>((db) =>
    [...db.cohorts].sort((a, b) => b.startsAt.localeCompare(a.startsAt)),
  ),
  save: mockApi<AdminCohortsAPI["save"]>((db, input) => {
    const id = input.id ?? crypto.randomUUID();
    const course = findItem(db.courses, input.courseId);
    const previous = db.cohorts.find((item) => item.id === id);
    const seats = { taken: previous?.taken ?? 0, waiting: previous?.waiting ?? 0 };
    const cohort = {
      ...cohortView(
        {
          ...input,
          id,
          startsAt: kstTime(input.startsAt),
          weeks: course.weekCount,
          liveMinutes: course.liveMinutes,
        },
        seats,
      ),
      ...seats,
      courseTitle: course.title,
      liveUrl: input.liveUrl,
      visible: input.visible,
      enrolled: previous?.enrolled ?? 0,
      offered: previous?.offered ?? 0,
    };
    if (previous) Object.assign(previous, cohort);
    else db.cohorts.push(cohort);
    return id;
  }),
  remove: mockApi<AdminCohortsAPI["remove"]>((db, id) => {
    db.cohorts = db.cohorts.filter((item) => item.id !== id);
  }),
  waits: mockApi<AdminCohortsAPI["waits"]>((db, cohortId) =>
    db.waits.filter((item) => item.cohortId === cohortId),
  ),
  offer: mockApi<AdminCohortsAPI["offer"]>((db, { waitId }) => {
    const wait = findItem(db.waits, waitId);
    const cohort = findItem(db.cohorts, wait.cohortId);
    if (!cohort.remaining)
      throw new Error("빈자리가 없습니다. 정원을 늘린 뒤 다시 내주세요.");
    Object.assign(wait, {
      status: "offered",
      statusLabel: "자리 남",
      order: null,
      offerExpiresLabel: "48시간",
    });
    cohort.waiting -= 1;
    cohort.offered += 1;
    cohort.taken += 1;
    cohort.remaining -= 1;
  }),
  cancelWait: mockApi<AdminCohortsAPI["cancelWait"]>((db, id) => {
    const wait = findItem(db.waits, id);
    findItem(db.cohorts, wait.cohortId).waiting -= wait.status === "waiting" ? 1 : 0;
    Object.assign(wait, { status: "cancelled", statusLabel: "취소", order: null });
  }),
} satisfies AdminCohortsAPI;
