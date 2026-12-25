import "server-only";
import { and, eq, gt, gte, inArray, isNull, lte, or } from "drizzle-orm";
import {
  cohorts,
  courses,
  downloadLogs,
  enrollments,
  lessonProgress,
  lessons,
  productCourses,
  productFiles,
  purchases,
  sections,
  type orders,
  type payments,
} from "@/server/db/schema";
import {
  calculateRefund,
  weeksToRefund,
  type RefundPart,
  type RefundQuote,
} from "@/lib/course";
import { rulesOf } from "./cohorts";
import { ensure, platformSettings, type Executor } from "./support";

type Order = typeof orders.$inferSelect;
type Payment = typeof payments.$inferSelect;

/**
 * 주문 하나를 지금 환불하면 얼마인지 셈한다. 읽기만 하므로 `atomic()` 안에서도 부른다.
 *
 * - 기수제: 신청한 때까지 라이브가 끝난 주. 출석과 다시 보기 기록은 보지 않는다. 결제한 뒤에 주를 지워도
 *   전체 주는 줄지 않는다.
 * - 상시 수강: 이 결제 뒤에 재생했거나 끝낸 차시. 환불받고 다시 산 과정의 예전 기록은 세지 않는다. 결제한 뒤에
 *   지운 차시도 전체에 넣는다.
 */
export async function quoteRefund(
  db: Executor,
  order: Order,
  payment: Payment,
  requestedAt: Date = new Date(),
): Promise<RefundQuote> {
  ensure(payment.approvedAt, "환불 가능한 결제가 없습니다.");
  const paidAt = payment.approvedAt;
  return calculateRefund({
    paid: payment.amount,
    refunded: payment.refundedAmount,
    paidAt,
    requestedAt,
    parts: order.cohortId
      ? [await findWeeks(db, order, order.cohortId, paidAt, requestedAt)]
      : await findParts(db, order, paidAt),
    policy: platformSettings().refund,
  });
}

/** 기수제 과정. 날짜는 `cohort.ts` 의 시간표를 그대로 쓴다. */
async function findWeeks(
  db: Executor,
  order: Order,
  cohortId: string,
  paidAt: Date,
  requestedAt: Date,
): Promise<RefundPart> {
  const [row] = await db
    .select({ cohort: cohorts, course: courses })
    .from(cohorts)
    .innerJoin(courses, eq(courses.id, cohorts.courseId))
    .where(eq(cohorts.id, cohortId));
  ensure(row, "기수를 찾을 수 없습니다.", "NOT_FOUND");
  const { cohort, course } = row;
  const bought = await db
    .select({ id: sections.id })
    .from(sections)
    .where(
      and(
        eq(sections.courseId, course.id),
        lte(sections.createdAt, paidAt),
        or(isNull(sections.deletedAt), gt(sections.deletedAt, paidAt)),
      ),
    );
  const weeks = weeksToRefund(
    rulesOf({ ...cohort, weeks: course.weekCount, liveMinutes: course.liveMinutes }),
    paidAt,
    requestedAt,
  );
  return {
    title: order.itemTitle,
    unit: "주",
    total: weeks.total + Math.max(0, bought.length - course.weekCount),
    used: weeks.used,
    weight: 1,
    // 라이브가 모두 끝나면 지난 주가 전체와 같아져 따로 기간을 보지 않는다.
    endsAt: null,
    extra: course.refundPolicy,
  };
}

async function findParts(
  db: Executor,
  order: Order,
  paidAt: Date,
): Promise<RefundPart[]> {
  const opened = await db
    .select({
      id: enrollments.id,
      courseId: enrollments.courseId,
      expiresAt: enrollments.expiresAt,
    })
    .from(enrollments)
    .where(eq(enrollments.orderId, order.id));
  const bundled = order.productId
    ? await db
        .select({ courseId: productCourses.courseId })
        .from(productCourses)
        .where(eq(productCourses.productId, order.productId))
    : [];
  // 묶음 구성이 나중에 바뀌어도 이 주문으로 연 과정은 빠지지 않는다.
  const courseIds = [
    ...new Set([
      ...(order.courseId ? [order.courseId] : []),
      ...opened.map((row) => row.courseId),
      ...bundled.map((row) => row.courseId),
    ]),
  ];
  if (!courseIds.length)
    return order.productId ? [await findFiles(db, order, paidAt)] : [];

  const [courseRows, lessonRows, watched] = await Promise.all([
    db
      .select({
        id: courses.id,
        title: courses.title,
        price: courses.price,
        extra: courses.refundPolicy,
      })
      .from(courses)
      .where(inArray(courses.id, courseIds)),
    db
      .select({ id: lessons.id, courseId: lessons.courseId })
      .from(lessons)
      .where(
        and(
          inArray(lessons.courseId, courseIds),
          or(isNull(lessons.deletedAt), gt(lessons.deletedAt, paidAt)),
        ),
      ),
    opened.length
      ? db
          .select({ lessonId: lessonProgress.lessonId })
          .from(lessonProgress)
          .where(
            and(
              inArray(
                lessonProgress.enrollmentId,
                opened.map((row) => row.id),
              ),
              gte(lessonProgress.updatedAt, paidAt),
              or(
                eq(lessonProgress.completed, true),
                gt(lessonProgress.positionSeconds, 0),
              ),
            ),
          )
      : [],
  ]);
  const watchedIds = new Set(watched.map((row) => row.lessonId));
  return courseIds.map((courseId): RefundPart => {
    const course = courseRows.find((row) => row.id === courseId);
    const own = lessonRows.filter((row) => row.courseId === courseId);
    return {
      title: course?.title ?? order.itemTitle,
      unit: "차시",
      total: own.length,
      used: own.filter((row) => watchedIds.has(row.id)).length,
      weight: course?.price ?? 0,
      endsAt: opened.find((row) => row.courseId === courseId)?.expiresAt ?? null,
      extra: course?.extra,
    };
  });
}

/** 파일 상품. 결제 뒤에 내려받은 파일을 쓴 것으로 본다. */
async function findFiles(
  db: Executor,
  order: Order,
  paidAt: Date,
): Promise<RefundPart> {
  const [files, downloads] = await Promise.all([
    db
      .select({ id: productFiles.id })
      .from(productFiles)
      .where(
        and(
          eq(productFiles.productId, order.productId!),
          inArray(productFiles.status, ["ready", "deleted"]),
          or(isNull(productFiles.deletedAt), gt(productFiles.deletedAt, paidAt)),
        ),
      ),
    db
      .selectDistinct({ fileId: downloadLogs.fileId })
      .from(downloadLogs)
      .innerJoin(purchases, eq(purchases.id, downloadLogs.purchaseId))
      .where(
        and(
          eq(purchases.orderId, order.id),
          gte(downloadLogs.createdAt, paidAt),
        ),
      ),
  ]);
  const taken = new Set(downloads.map((row) => row.fileId));
  return {
    title: order.itemTitle,
    unit: "파일",
    total: files.length,
    used: files.filter((row) => taken.has(row.id)).length,
    weight: 1,
    endsAt: null,
  };
}
