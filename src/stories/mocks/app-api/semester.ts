import type { SemesterAPI } from "@/services/app/api/semester";
import { mockApi } from "../runtime";
import { nowLabel } from "../labels";
export const semester = {
  findAll: mockApi<SemesterAPI["findAll"]>((db) => db.semesters),
  waits: mockApi<SemesterAPI["waits"]>((db) =>
    db.waits.filter((item) => item.userId === db.appUser?.id),
  ),
  join: mockApi<SemesterAPI["join"]>((db, input) => {
    const course = db.courses.find((item) =>
      item.cohorts.some((cohort) => cohort.id === input.cohortId),
    );
    const cohort = course?.cohorts.find((item) => item.id === input.cohortId);
    if (!course || !cohort?.canWait || !db.appUser)
      throw new Error("이 기수는 대기 신청을 받지 않아요.");
    const id = crypto.randomUUID();
    db.waits.push({
      id,
      cohortId: cohort.id,
      cohortName: cohort.name,
      courseId: course.id,
      courseTitle: course.title,
      userId: db.appUser.id,
      name: input.name,
      email: input.email,
      phone: input.phone,
      status: "waiting",
      statusLabel: "대기 중",
      order: db.waits.length + 1,
      queuedLabel: nowLabel(),
      offerExpiresLabel: null,
      startsAt: cohort.startsAt,
    });
    return id;
  }),
  leave: mockApi<SemesterAPI["leave"]>((db, waitId) => {
    db.waits = db.waits.filter((item) => item.id !== waitId);
  }),
} satisfies SemesterAPI;
