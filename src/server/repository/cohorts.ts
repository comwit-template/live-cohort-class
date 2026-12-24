import "server-only";
import { and, asc, desc, eq, gt, inArray, isNull, or } from "drizzle-orm";
import { getDb } from "@/server/db";
import {
  cohorts,
  cohortWaits,
  courses,
  enrollments,
  instructors,
  lessonProgress,
  orders,
} from "@/server/db/schema";
import {
  cohortStatus,
  shortDay,
  type CohortInput,
  type CohortSeats,
  type OfferInput,
  type WaitInput,
} from "@/lib/course";
import { atomic } from "./atomic";
import { findCurriculum } from "./catalog";
import {
  audit,
  CourseError,
  ensure,
  stamp,
  toDate,
  updated,
  type Executor,
} from "./support";
import { uuid } from "./id";

type Cohort = typeof cohorts.$inferSelect;
type Wait = typeof cohortWaits.$inferSelect;
/** 계산에 필요한 과정 값(주 수, 라이브 길이)과 지금의 자리 수를 함께 담은 기수. */
export type CohortRow = Cohort & {
  weeks: number;
  liveMinutes: number;
  seats: CohortSeats & { enrolled: number; offered: number };
};
type CourseRules = { id: string; weekCount: number; liveMinutes: number };

export const rulesOf = (
  row: Cohort & { weeks: number; liveMinutes: number },
) => ({
  ...row,
  skipDates: JSON.parse(row.skipDates) as string[],
});

/**
 * 자리를 쓰는 수. 수강 중인 사람 + 아직 만료되지 않은 결제 대기 주문 + 대기자에게 내준 자리.
 * 자리를 받은 대기자가 결제하는 동안에는 주문과 내준 자리를 한 번만 센다.
 */
async function findSeats(db: Executor, ids: string[], now: Date) {
  const seats = new Map<string, CohortRow["seats"]>(
    ids.map((id) => [id, { taken: 0, waiting: 0, enrolled: 0, offered: 0 }]),
  );
  if (!ids.length) return seats;
  const [enrolled, pending, waits] = await Promise.all([
    db
      .select({ cohortId: enrollments.cohortId })
      .from(enrollments)
      .where(
        and(
          inArray(enrollments.cohortId, ids),
          eq(enrollments.status, "active"),
          isNull(enrollments.deletedAt),
        ),
      ),
    db
      .select({ cohortId: orders.cohortId, userId: orders.customerId })
      .from(orders)
      .where(
        and(
          inArray(orders.cohortId, ids),
          eq(orders.status, "pending"),
          // 승인 확인 중인 결제는 만료 시각이 지나도 자리를 놓지 않는다.
          or(gt(orders.expiresAt, now), inArray(orders.paymentStatus, ["processing", "review"])),
        ),
      ),
    db
      .select()
      .from(cohortWaits)
      .where(
        and(
          inArray(cohortWaits.cohortId, ids),
          inArray(cohortWaits.status, ["waiting", "offered"]),
        ),
      ),
  ]);
  for (const row of enrolled) {
    const seat = seats.get(row.cohortId!)!;
    seat.enrolled += 1;
    seat.taken += 1;
  }
  const paying = new Set(pending.map((row) => `${row.cohortId}:${row.userId}`));
  for (const row of pending) seats.get(row.cohortId!)!.taken += 1;
  for (const row of waits) {
    const seat = seats.get(row.cohortId)!;
    if (row.status === "waiting") seat.waiting += 1;
    else if (
      holdsSeat(row, now) &&
      !paying.has(`${row.cohortId}:${row.userId}`)
    ) {
      seat.offered += 1;
      seat.taken += 1;
    }
  }
  return seats;
}
const holdsSeat = (wait: Wait, now: Date) =>
  wait.status === "offered" &&
  !!wait.offerExpiresAt &&
  wait.offerExpiresAt > now;

async function complete(
  db: Executor,
  rows: Cohort[],
  courseRules: CourseRules[],
  now = new Date(),
): Promise<CohortRow[]> {
  const seats = await findSeats(
    db,
    rows.map((row) => row.id),
    now,
  );
  return rows.map((row) => {
    const course = courseRules.find((item) => item.id === row.courseId)!;
    return {
      ...row,
      weeks: course.weekCount,
      liveMinutes: course.liveMinutes,
      seats: seats.get(row.id)!,
    };
  });
}

/** 강의 목록과 상세에 붙는 공개 기수. 시작이 이른 것부터. */
export async function findPublicByCourses(
  db: Executor,
  courseRules: CourseRules[],
) {
  if (!courseRules.length) return [];
  const rows = await db
    .select()
    .from(cohorts)
    .where(
      and(
        inArray(
          cohorts.courseId,
          courseRules.map((course) => course.id),
        ),
        isNull(cohorts.deletedAt),
        eq(cohorts.visible, true),
      ),
    )
    .orderBy(asc(cohorts.startsAt));
  return complete(db, rows, courseRules);
}

async function findOne(db: Executor, id: string) {
  const [row] = await db
    .select({ cohort: cohorts, course: courses })
    .from(cohorts)
    .innerJoin(courses, eq(courses.id, cohorts.courseId))
    .where(and(eq(cohorts.id, id), isNull(cohorts.deletedAt)));
  if (!row) return null;
  const [cohort] = await complete(db, [row.cohort], [row.course]);
  return { cohort, course: row.course };
}
/** 달력 파일처럼 로그인 없이 읽는 기수. 공개한 과정의 공개 기수만. */
export async function findPublicById(id: string) {
  const db = await getDb();
  const found = await findOne(db, id);
  ensure(
    found?.cohort.visible &&
      found.course.status === "published" &&
      !found.course.deletedAt,
    "기수를 찾을 수 없습니다.",
    "NOT_FOUND",
  );
  return { ...found, sections: await findCurriculum(db, found.course.id) };
}

type SeatRequest = { cohortId: string; courseId: string; userId: string };
/** 이 사람이 지금 이 기수를 신청할 수 있는지. 자리를 받은 대기자는 모집이 끝난 뒤에도 신청할 수 있다. */
export async function findSeat(db: Executor, request: SeatRequest) {
  const found = await findOne(db, request.cohortId);
  if (!found || found.course.id !== request.courseId || !found.cohort.visible)
    return { cohort: null, blocked: "신청할 수 없는 기수입니다." };
  const { cohort } = found;
  const now = new Date();
  const status = cohortStatus(rulesOf(cohort), cohort.seats, now);
  const [wait] = await db
    .select()
    .from(cohortWaits)
    .where(
      and(
        eq(cohortWaits.cohortId, cohort.id),
        eq(cohortWaits.userId, request.userId),
      ),
    );
  const blocked =
    status.stage === "ended"
      ? "이미 끝난 기수입니다."
      : status.canEnroll || (wait && holdsSeat(wait, now))
        ? null
        : {
            upcoming: `모집은 ${shortDay(cohort.enrollFrom)}에 열려요.`,
            full: "정원이 찼어요. 대기 신청을 남겨주세요.",
            closed: status.canWait
              ? "모집이 끝났어요. 대기 신청을 남겨주세요."
              : "모집이 끝났어요.",
            open: null,
          }[status.recruit];
  return { cohort, blocked };
}
/** 주문을 만들기 직전에 `atomic` 안에서 부른다. */
export async function ensureSeat(tx: Executor, request: SeatRequest) {
  const { cohort, blocked } = await findSeat(tx, request);
  if (blocked || !cohort) throw new CourseError(blocked!, "COHORT_CLOSED");
  return cohort;
}

// ── 대기 ─────────────────────────────────────────────────────────
export async function joinWait(input: WaitInput, userId: string) {
  return atomic(async (tx, add) => {
    const found = await findOne(tx, input.cohortId);
    ensure(
      found?.cohort.visible && found.course.status === "published",
      "신청할 수 없는 기수입니다.",
      "NOT_FOUND",
    );
    const [enrolled] = await tx
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(
        and(
          eq(enrollments.courseId, found.course.id),
          eq(enrollments.userId, userId),
          eq(enrollments.status, "active"),
        ),
      );
    ensure(!enrolled, "이미 수강 중인 과정입니다.", "ALREADY_OWNED");
    const now = new Date();
    const [wait] = await tx
      .select()
      .from(cohortWaits)
      .where(
        and(
          eq(cohortWaits.cohortId, input.cohortId),
          eq(cohortWaits.userId, userId),
        ),
      );
    // 이미 줄을 섰거나 자리를 받았으면 순서를 그대로 둔다.
    if (wait && (wait.status === "waiting" || holdsSeat(wait, now)))
      return wait.id;
    const status = cohortStatus(rulesOf(found.cohort), found.cohort.seats, now);
    ensure(
      status.canWait,
      status.canEnroll
        ? "지금 바로 신청할 수 있어요."
        : "이 기수는 대기 신청을 받지 않아요.",
      "WAIT_CLOSED",
    );
    const id = wait?.id ?? uuid();
    const data = {
      name: input.name,
      email: input.email,
      phone: input.phone,
      status: "waiting" as const,
      queuedAt: now,
      offerExpiresAt: null,
    };
    add(
      wait
        ? tx
            .update(cohortWaits)
            .set({ ...data, ...updated() })
            .where(eq(cohortWaits.id, id))
        : tx.insert(cohortWaits).values({
            id,
            cohortId: input.cohortId,
            userId,
            ...data,
            ...stamp(),
          }),
    );
    add(audit(tx, userId, "wait.joined", id, { cohortId: input.cohortId }));
    return id;
  });
}
/** 본인(userId)이나 운영자가 대기를 거둔다. */
export async function cancelWait(id: string, actorId: string, userId?: string) {
  await atomic(async (tx, add) => {
    const [wait] = await tx
      .select()
      .from(cohortWaits)
      .where(eq(cohortWaits.id, id));
    ensure(
      wait && (!userId || wait.userId === userId),
      "대기 신청을 찾을 수 없습니다.",
    );
    ensure(wait.status !== "enrolled", "이미 신청을 마쳤습니다.");
    if (wait.status === "cancelled") return;
    add(
      tx
        .update(cohortWaits)
        .set({ status: "cancelled", offerExpiresAt: null, ...updated() })
        .where(eq(cohortWaits.id, id)),
    );
    add(audit(tx, actorId, "wait.cancelled", id));
  });
}
/** 빈자리를 대기자에게 내준다. 정한 시간 동안 그 사람만 신청할 수 있다. */
export async function offerSeat(input: OfferInput, actorId: string) {
  await atomic(async (tx, add) => {
    const [wait] = await tx
      .select()
      .from(cohortWaits)
      .where(eq(cohortWaits.id, input.waitId));
    ensure(
      wait && (wait.status === "waiting" || wait.status === "offered"),
      "기다리는 신청이 아닙니다.",
    );
    const now = new Date();
    const found = await findOne(tx, wait.cohortId);
    ensure(found, "기수를 찾을 수 없습니다.");
    const status = cohortStatus(rulesOf(found.cohort), found.cohort.seats, now);
    ensure(status.stage !== "ended", "이미 끝난 기수입니다.");
    // 이미 받은 자리를 늘리는 것이면 새 자리가 필요 없다.
    ensure(
      holdsSeat(wait, now) || status.remaining > 0,
      "빈자리가 없습니다. 정원을 늘린 뒤 다시 내주세요.",
      "COHORT_FULL",
    );
    add(
      tx
        .update(cohortWaits)
        .set({
          status: "offered",
          offerExpiresAt: new Date(now.getTime() + input.hours * 60 * 60_000),
          ...updated(),
        })
        .where(eq(cohortWaits.id, wait.id)),
    );
    add(audit(tx, actorId, "wait.offered", wait.id, { hours: input.hours }));
  });
}
const waitSelect = {
  wait: cohortWaits,
  cohort: cohorts,
  course: { id: courses.id, title: courses.title },
} as const;
export type WaitRow = {
  wait: Wait;
  cohort: Cohort;
  course: { id: string; title: string };
  order: number | null;
};
async function withOrder(
  db: Executor,
  rows: Omit<WaitRow, "order">[],
): Promise<WaitRow[]> {
  const ids = [...new Set(rows.map((row) => row.wait.cohortId))];
  const queue = ids.length
    ? await db
        .select({ id: cohortWaits.id, cohortId: cohortWaits.cohortId })
        .from(cohortWaits)
        .where(
          and(
            inArray(cohortWaits.cohortId, ids),
            eq(cohortWaits.status, "waiting"),
          ),
        )
        .orderBy(asc(cohortWaits.queuedAt), asc(cohortWaits.id))
    : [];
  return rows.map((row) => {
    const place = queue
      .filter((item) => item.cohortId === row.wait.cohortId)
      .findIndex((item) => item.id === row.wait.id);
    return { ...row, order: place < 0 ? null : place + 1 };
  });
}
export async function findWaits(cohortId: string) {
  const db = await getDb();
  const rows = await db
    .select(waitSelect)
    .from(cohortWaits)
    .innerJoin(cohorts, eq(cohorts.id, cohortWaits.cohortId))
    .innerJoin(courses, eq(courses.id, cohorts.courseId))
    .where(eq(cohortWaits.cohortId, cohortId))
    .orderBy(asc(cohortWaits.queuedAt), asc(cohortWaits.id))
    .limit(500);
  return withOrder(db, rows);
}
export async function findWaitsByUser(userId: string) {
  const db = await getDb();
  const rows = await db
    .select(waitSelect)
    .from(cohortWaits)
    .innerJoin(cohorts, eq(cohorts.id, cohortWaits.cohortId))
    .innerJoin(courses, eq(courses.id, cohorts.courseId))
    .where(
      and(
        eq(cohortWaits.userId, userId),
        inArray(cohortWaits.status, ["waiting", "offered"]),
        isNull(cohorts.deletedAt),
        gt(cohorts.startsAt, new Date(Date.now() - 7 * 24 * 60 * 60_000)),
      ),
    )
    .orderBy(asc(cohorts.startsAt));
  return withOrder(db, rows);
}

// ── 내 학기 ──────────────────────────────────────────────────────
/** 수강 중인 기수의 시간표와 진도. 접속 주소는 여기서만 나간다. */
export async function findSemesters(userId: string) {
  const db = await getDb();
  const rows = await db
    .select({
      enrollment: enrollments,
      cohort: cohorts,
      course: courses,
      instructorName: instructors.name,
    })
    .from(enrollments)
    .innerJoin(cohorts, eq(cohorts.id, enrollments.cohortId))
    .innerJoin(courses, eq(courses.id, enrollments.courseId))
    .leftJoin(instructors, eq(instructors.id, courses.instructorId))
    .where(
      and(
        eq(enrollments.userId, userId),
        eq(enrollments.status, "active"),
        isNull(enrollments.deletedAt),
      ),
    )
    .orderBy(desc(cohorts.startsAt))
    .limit(20);
  if (!rows.length) return [];
  const [completed, progress, curricula] = await Promise.all([
    complete(
      db,
      rows.map((row) => row.cohort),
      rows.map((row) => row.course),
    ),
    db
      .select()
      .from(lessonProgress)
      .where(
        and(
          inArray(
            lessonProgress.enrollmentId,
            rows.map((row) => row.enrollment.id),
          ),
          eq(lessonProgress.completed, true),
        ),
      ),
    Promise.all(rows.map((row) => findCurriculum(db, row.course.id))),
  ]);
  return rows.map((row, index) => ({
    ...row,
    cohort: completed[index],
    sections: curricula[index],
    completed: progress
      .filter((item) => item.enrollmentId === row.enrollment.id)
      .map((item) => item.lessonId),
  }));
}

// ── 관리자 ───────────────────────────────────────────────────────
export async function findAll() {
  const db = await getDb();
  const rows = await db
    .select({ cohort: cohorts, course: courses })
    .from(cohorts)
    .innerJoin(courses, eq(courses.id, cohorts.courseId))
    .where(isNull(cohorts.deletedAt))
    .orderBy(desc(cohorts.startsAt), asc(courses.title))
    .limit(300);
  const completed = await complete(
    db,
    rows.map((row) => row.cohort),
    rows.map((row) => row.course),
  );
  return rows.map((row, index) => ({
    ...completed[index],
    courseTitle: row.course.title,
  }));
}
export async function save(input: CohortInput, actorId: string) {
  return atomic(async (tx, add) => {
    const id = input.id ?? uuid();
    const [course] = await tx
      .select({ id: courses.id, format: courses.format })
      .from(courses)
      .where(and(eq(courses.id, input.courseId), isNull(courses.deletedAt)));
    ensure(course, "과정을 찾을 수 없습니다.");
    ensure(
      course.format === "cohort",
      "기수제 과정에만 기수를 만들 수 있습니다. 강의에서 운영 방식을 먼저 바꿔주세요.",
    );
    if (input.id) {
      const found = await findOne(tx, id);
      ensure(found, "기수를 찾을 수 없습니다.", "NOT_FOUND");
      const { taken } = found.cohort.seats;
      ensure(
        found.cohort.courseId === input.courseId || !taken,
        "신청한 사람이 있는 기수는 다른 과정으로 옮길 수 없습니다.",
      );
      ensure(
        input.capacity >= taken,
        `이미 ${taken}자리를 쓰고 있어 정원을 더 줄일 수 없습니다.`,
      );
    }
    const data = {
      courseId: input.courseId,
      name: input.name,
      startsAt: toDate(input.startsAt)!,
      skipDates: JSON.stringify([...new Set(input.skipDates)].sort()),
      enrollFrom: input.enrollFrom,
      enrollUntil: input.enrollUntil,
      capacity: input.capacity,
      liveUrl: input.liveUrl,
      visible: input.visible,
      ...updated(),
    };
    add(
      input.id
        ? tx.update(cohorts).set(data).where(eq(cohorts.id, id))
        : tx.insert(cohorts).values({ id, ...stamp(), ...data }),
    );
    add(audit(tx, actorId, "cohort.saved", id));
    return id;
  });
}
export async function remove(id: string, actorId: string) {
  await atomic(async (tx, add) => {
    const found = await findOne(tx, id);
    ensure(found, "기수를 찾을 수 없습니다.", "NOT_FOUND");
    ensure(
      !found.cohort.seats.taken,
      "신청한 사람이 있는 기수는 지울 수 없습니다. 공개를 꺼 주세요.",
    );
    add(
      tx
        .update(cohorts)
        .set({ deletedAt: new Date(), ...updated() })
        .where(eq(cohorts.id, id)),
    );
    add(
      tx
        .update(cohortWaits)
        .set({ status: "cancelled", offerExpiresAt: null, ...updated() })
        .where(
          and(
            eq(cohortWaits.cohortId, id),
            inArray(cohortWaits.status, ["waiting", "offered"]),
          ),
        ),
    );
    add(audit(tx, actorId, "cohort.removed", id));
  });
}
