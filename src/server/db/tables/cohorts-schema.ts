import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { id, timestamps } from "./shared-schema";
import { appAuthUser } from "../plugin/auth/app-schema";
import { courses } from "./catalog-schema";

// ── 기수·대기 ────────────────────────────────────────────────────
/** 기수. 주차 날짜는 저장하지 않고 startsAt 과 skipDates 로 계산한다(`src/lib/course/cohort.ts`). */
export const cohorts = sqliteTable(
  "cohorts",
  {
    id: id(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id),
    name: text("name").notNull(),
    /** 첫 라이브 시각 */
    startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
    /** 라이브를 쉬는 한국 날짜 목록(JSON). 그 주를 건너뛰고 한 주씩 밀린다. */
    skipDates: text("skip_dates").notNull().default("[]"),
    /** 모집 첫날과 마지막 날(한국 날짜 YYYY-MM-DD, 마지막 날 포함) */
    enrollFrom: text("enroll_from").notNull(),
    enrollUntil: text("enroll_until").notNull(),
    capacity: integer("capacity").notNull(),
    /** 라이브 접속 주소. 수강 중인 사람에게만 보낸다. */
    liveUrl: text("live_url").notNull().default(""),
    visible: integer("visible", { mode: "boolean" }).notNull().default(true),
    ...timestamps(),
  },
  (t) => [
    index("cohorts_course_idx").on(t.courseId, t.deletedAt, t.startsAt),
    index("cohorts_list_idx").on(t.deletedAt, t.startsAt),
    check("cohorts_capacity_check", sql`${t.capacity} > 0`),
    check("cohorts_period_check", sql`${t.enrollFrom} <= ${t.enrollUntil}`),
  ],
);

/** 대기 신청. 운영자가 자리를 내주면 offerExpiresAt 까지 그 사람만 신청할 수 있다. */
export const cohortWaits = sqliteTable(
  "cohort_waits",
  {
    id: id(),
    cohortId: text("cohort_id")
      .notNull()
      .references(() => cohorts.id),
    userId: text("user_id")
      .notNull()
      .references(() => appAuthUser.id),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull().default(""),
    status: text("status", { enum: ["waiting", "offered", "enrolled", "cancelled"] })
      .notNull()
      .default("waiting"),
    /** 줄 선 시각. 취소했다가 다시 신청하면 맨 뒤로 간다. */
    queuedAt: integer("queued_at", { mode: "timestamp_ms" }).notNull(),
    offerExpiresAt: integer("offer_expires_at", { mode: "timestamp_ms" }),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("cohort_waits_user_uq").on(t.cohortId, t.userId),
    index("cohort_waits_queue_idx").on(t.cohortId, t.status, t.queuedAt),
    index("cohort_waits_mine_idx").on(t.userId, t.status),
  ],
);
