import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createClient, type Client } from "@libsql/client";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import type { Database } from "@/server/db";
import * as schema from "@/server/db/schema";
import type { CheckoutInput } from "@/lib/course";

const context = vi.hoisted(() => ({ db: null as Database | null }));
vi.mock("@/server/db", () => ({ getDb: async () => context.db! }));
vi.mock("@/server/config", () => ({
  config: {
    ORDER_EXPIRY_MINUTES: "30",
    REFUND_WINDOW_DAYS: "7",
    REFUND_PROGRESS_LIMIT: "30",
    PAYMENT_MODE: "test",
    PLATFORM_NAME: "SEMESTER",
  },
}));
vi.mock("@/server/storage", () => ({}));
vi.mock("@/server/payments", () => ({
  TossError: class extends Error {},
  toss: {
    // 토스가 승인했다고 답한 것으로 본다.
    confirm: async (input: { paymentKey: string; orderId: string; amount: number }) => ({
      paymentKey: input.paymentKey,
      orderId: input.orderId,
      totalAmount: input.amount,
      balanceAmount: input.amount,
      status: "DONE",
    }),
  },
}));
import {
  catalogRepository,
  cohortRepository,
  enrollmentRepository,
  orderRepository,
  paymentRepository,
  productRepository,
} from "@/server/repository";
import { presentSemester } from "@/server/course/presenters";

let dir: string;
let client: Client;
const kst = (text: string) => new Date(`${text}+09:00`);
const user = (name: string) => ({ id: name, email: `${name}@example.com` });

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: kst("2027-02-10T12:00:00") });
  dir = mkdtempSync(join(tmpdir(), "cohort-test-"));
  client = createClient({ url: `file:${join(dir, "db.sqlite")}` });
  context.db = drizzle(client, { schema }) as unknown as Database;
  await migrate(context.db, { migrationsFolder: "./migrations" });
  for (const name of ["a", "b", "c", "d"])
    await context.db.insert(schema.appAuthUser).values({
      ...user(name),
      name,
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
});
afterEach(() => {
  vi.useRealTimers();
  client.close();
  rmSync(dir, { recursive: true, force: true });
});

async function school(options: { capacity?: number; price?: number } = {}) {
  const courseId = await catalogRepository.save(
    {
      title: "포스터 스튜디오",
      slug: "poster",
      categoryId: null,
      instructorId: null,
      summary: "",
      description: "",
      thumbnail: null,
      scene: null,
      format: "cohort",
      liveMinutes: 120,
      refundPolicy: "",
      level: "beginner",
      price: options.price ?? 680000,
      discountPrice: null,
      discountEndsAt: null,
      status: "published",
      sections: ["하나", "둘", "셋"].map((title) => ({
        title,
        assignment: `${title} 과제`,
        supplies: `${title} 준비물`,
        lessons: [
          { title: "다시 보기", video: null, durationSeconds: 7200, isPreview: false, content: "" },
        ],
      })),
    },
    "owner",
  );
  const cohort = {
    courseId,
    name: "4기",
    startsAt: "2027-03-09T20:00",
    skipDates: ["2027-03-16"],
    enrollFrom: "2027-02-01",
    enrollUntil: "2027-03-05",
    capacity: options.capacity ?? 2,
    liveUrl: "https://meet.example/room",
    visible: true,
  };
  const cohortId = await cohortRepository.save(cohort, "owner");
  return { courseId, cohortId, cohort };
}
const request = (
  courseId: string,
  cohortId: string | null,
  key: string,
  free = false,
): CheckoutInput => ({
  itemType: "course",
  itemId: courseId,
  cohortId,
  couponCode: null,
  requestKey: `request-${key}`,
  contact: free
    ? { name: key, email: `${key}@example.com`, phone: "", consent: true }
    : null,
});
const wait = (cohortId: string, name: string) => ({
  cohortId,
  name,
  email: `${name}@example.com`,
  phone: "",
  consent: true as const,
});
const seats = async (courseId: string) =>
  (await catalogRepository.findById(courseId, true)).cohorts[0].seats;

it("refuses an order without a cohort, before it opens and after it closes in Korean time", async () => {
  const { courseId, cohortId } = await school();
  await expect(
    orderRepository.create(request(courseId, null, "none"), user("a")),
  ).rejects.toThrow("기수를 골라주세요.");
  vi.setSystemTime(kst("2027-01-31T23:59:59"));
  await expect(
    orderRepository.create(request(courseId, cohortId, "early"), user("a")),
  ).rejects.toThrow("모집은 2.1에 열려요.");
  vi.setSystemTime(kst("2027-03-06T00:00:00"));
  await expect(
    orderRepository.create(request(courseId, cohortId, "late1"), user("a")),
  ).rejects.toThrow("모집이 끝났어요.");
  expect(
    await orderRepository.quote(request(courseId, cohortId, "quote"), "a"),
  ).toMatchObject({ blocked: "모집이 끝났어요. 대기 신청을 남겨주세요." });
  vi.setSystemTime(kst("2027-03-05T23:59:59"));
  expect(
    await orderRepository.create(request(courseId, cohortId, "last1"), user("a")),
  ).toMatchObject({ status: "pending", cohortId, itemTitle: "포스터 스튜디오 4기" });
});

it("gives the last seat to only one of two people who apply at the same time", async () => {
  const { courseId, cohortId } = await school({ capacity: 1, price: 0 });
  const results = await Promise.allSettled([
    orderRepository.create(request(courseId, cohortId, "free-a", true), user("a")),
    orderRepository.create(request(courseId, cohortId, "free-b", true), user("b")),
  ]);
  expect(results.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
  expect(await seats(courseId)).toMatchObject({ enrolled: 1, taken: 1 });
});

it("holds a seat while someone pays, releases it when the order expires and keeps the cohort on payment", async () => {
  const { courseId, cohortId } = await school({ capacity: 1 });
  await orderRepository.create(request(courseId, cohortId, "pay-a"), user("a"));
  await expect(
    orderRepository.create(request(courseId, cohortId, "pay-b"), user("b")),
  ).rejects.toThrow("정원이 찼어요.");
  vi.setSystemTime(kst("2027-02-10T12:31:00"));
  await orderRepository.expirePending();
  const order = await orderRepository.create(
    request(courseId, cohortId, "pay-b2"),
    user("b"),
  );
  await paymentRepository.confirm(
    { orderId: order.number, paymentKey: "key-b", amount: order.total },
    "b",
  );
  expect(await seats(courseId)).toMatchObject({ enrolled: 1, taken: 1 });
  const [semester] = await cohortRepository.findSemesters("b");
  expect(semester.cohort.id).toBe(cohortId);
});

it("queues people when full, keeps a freed seat for them and lets only the invited person in", async () => {
  const { courseId, cohortId } = await school({ capacity: 1, price: 0 });
  await expect(cohortRepository.joinWait(wait(cohortId, "b"), "b")).rejects.toThrow(
    "지금 바로 신청할 수 있어요.",
  );
  await orderRepository.create(request(courseId, cohortId, "full-a", true), user("a"));
  const second = await cohortRepository.joinWait(wait(cohortId, "b"), "b");
  vi.setSystemTime(kst("2027-02-10T12:01:00"));
  const third = await cohortRepository.joinWait(wait(cohortId, "c"), "c");
  // 다시 눌러도 순서는 그대로다.
  expect(await cohortRepository.joinWait(wait(cohortId, "b"), "b")).toBe(second);
  expect((await cohortRepository.findWaits(cohortId)).map((row) => [row.wait.name, row.order])).toEqual([
    ["b", 1],
    ["c", 2],
  ]);
  await expect(
    cohortRepository.offerSeat({ waitId: second, hours: 48 }, "owner"),
  ).rejects.toThrow("빈자리가 없습니다.");

  // 한 자리가 비어도 지나가던 사람이 아니라 기다린 사람의 자리다.
  const [enrolled] = (await enrollmentRepository.findAll(
    { search: "", status: "active", courseId },
    { page: 1, limit: 10 },
  )).items;
  expect(enrolled.cohortName).toBe("4기");
  await enrollmentRepository.revoke({ enrollmentId: enrolled.id, reason: "환불" }, "owner");
  await expect(
    orderRepository.create(request(courseId, cohortId, "pass-d", true), user("d")),
  ).rejects.toThrow("정원이 찼어요.");

  // 모집이 끝난 뒤에도 자리를 받은 사람은 신청할 수 있고, 다른 사람은 할 수 없다.
  vi.setSystemTime(kst("2027-03-06T09:00:00"));
  await cohortRepository.offerSeat({ waitId: second, hours: 48 }, "owner");
  expect(await seats(courseId)).toMatchObject({ taken: 1, offered: 1, waiting: 1 });
  await expect(
    orderRepository.create(request(courseId, cohortId, "wait-c", true), user("c")),
  ).rejects.toThrow("모집이 끝났어요.");
  await orderRepository.create(request(courseId, cohortId, "wait-b", true), user("b"));
  expect(await seats(courseId)).toMatchObject({ enrolled: 1, taken: 1, offered: 0, waiting: 1 });
  await cohortRepository.cancelWait(third, "c", "c");
  expect(await cohortRepository.findWaitsByUser("c")).toEqual([]);
});

it("frees an invited seat when its time runs out", async () => {
  const { courseId, cohortId, cohort } = await school({ capacity: 1, price: 0 });
  await orderRepository.create(request(courseId, cohortId, "hold-a", true), user("a"));
  const id = await cohortRepository.joinWait(wait(cohortId, "b"), "b");
  await cohortRepository.save({ ...cohort, id: cohortId, capacity: 2 }, "owner");
  await cohortRepository.offerSeat({ waitId: id, hours: 1 }, "owner");
  expect(await seats(courseId)).toMatchObject({ taken: 2 });
  vi.setSystemTime(kst("2027-02-10T13:01:00"));
  await expect(
    cohortRepository.cancelWait(id, "c", "c"),
  ).rejects.toThrow("대기 신청을 찾을 수 없습니다.");
  expect(await seats(courseId)).toMatchObject({ taken: 1, offered: 0 });
  await orderRepository.create(request(courseId, cohortId, "after-d", true), user("d"));
  await expect(
    orderRepository.create(request(courseId, cohortId, "after-b", true), user("b")),
  ).rejects.toThrow("정원이 찼어요.");
});

it("shows the live address only to people in the cohort and starts with their weeks", async () => {
  const { courseId, cohortId } = await school({ price: 0 });
  await orderRepository.create(request(courseId, cohortId, "live-a", true), user("a"));
  const open = await catalogRepository.findById(courseId, true);
  const { presentCourseDetail } = await import("@/server/course/presenters");
  expect(JSON.stringify(presentCourseDetail(open, "public"))).not.toContain("meet.example");
  vi.setSystemTime(kst("2027-03-23T09:00:00"));
  const semester = presentSemester((await cohortRepository.findSemesters("a"))[0]);
  expect(semester.liveUrl).toBe("https://meet.example/room");
  // 3월 16일은 쉬므로 둘째 주가 23일이다.
  expect(semester.weeks.map((week) => week.startsAt.slice(0, 10))).toEqual([
    "2027-03-09",
    "2027-03-23",
    "2027-03-30",
  ]);
  expect(semester.cohort.currentWeek).toBe(2);
  expect(await cohortRepository.findSemesters("b")).toEqual([]);
});

it("protects seats when the owner edits a cohort, grants a seat or bundles a course", async () => {
  const { courseId, cohortId, cohort } = await school({ capacity: 2, price: 0 });
  await orderRepository.create(request(courseId, cohortId, "edit-a", true), user("a"));
  await orderRepository.create(request(courseId, cohortId, "edit-b", true), user("b"));
  await expect(
    cohortRepository.save({ ...cohort, id: cohortId, capacity: 1 }, "owner"),
  ).rejects.toThrow("이미 2자리를 쓰고 있어");
  await expect(cohortRepository.remove(cohortId, "owner")).rejects.toThrow(
    "신청한 사람이 있는 기수",
  );
  const grant = { courseId, email: "c@example.com", expiresAt: null };
  await expect(
    enrollmentRepository.grant({ ...grant, cohortId: null }, "owner"),
  ).rejects.toThrow("기수를 골라주세요.");
  // 운영자가 직접 넣는 자리는 정원을 넘길 수 있다.
  await enrollmentRepository.grant({ ...grant, cohortId }, "owner");
  expect(await seats(courseId)).toMatchObject({ enrolled: 3 });
  await expect(
    productRepository.save(
      {
        title: "묶음",
        slug: "bundle",
        categoryId: null,
        summary: "",
        description: "",
        thumbnail: null,
        kind: "bundle",
        price: 1000,
        discountPrice: null,
        discountEndsAt: null,
        status: "draft",
        downloadLimit: null,
        fileIds: [],
        courseIds: [courseId],
      },
      "owner",
    ),
  ).rejects.toThrow("기수제 과정은 묶을 수 없습니다.");
  // 숨긴 기수는 신청도 대기도 받지 않는다.
  await context.db!.update(schema.cohorts).set({ visible: false }).where(eq(schema.cohorts.id, cohortId));
  await expect(cohortRepository.joinWait(wait(cohortId, "d"), "d")).rejects.toThrow(
    "신청할 수 없는 기수입니다.",
  );
});
