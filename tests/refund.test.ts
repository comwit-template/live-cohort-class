import { expect, it } from "vitest";
import {
  calculateRefund,
  weeksToRefund,
  checkRefundAmount,
  refundFormula,
  refundPolicy,
  refundPolicyLines,
  refundSummary,
  splitWon,
  type RefundInputs,
  type RefundPart,
} from "@/lib/course";

const paidAt = new Date("2026-12-01T15:30:00+09:00");
const day = (days: number, time = "12:00:00") =>
  new Date(Date.parse(`2026-12-01T${time}+09:00`) + days * 86_400_000);
const part = (total: number, used: number, more: Partial<RefundPart> = {}) => ({
  title: "클래스",
  unit: "차시" as const,
  total,
  used,
  weight: 1,
  endsAt: null,
  ...more,
});
const refund = (more: Partial<RefundInputs> = {}) =>
  calculateRefund({
    paid: 50_000,
    refunded: 0,
    paidAt,
    requestedAt: day(3),
    parts: [part(100, 0)],
    policy: refundPolicy(),
    ...more,
  });

it.each([
  [0, 50_000, "unused"],
  [1, 49_500, "used"],
  [30, 35_000, "used"],
  [99, 500, "used"],
  [100, 0, "none"],
] as const)("%i%% 를 들으면 %i원을 돌려준다", (used, amount, reason) => {
  // 기간 안이든 한참 지났든 들은 만큼만 뺀다.
  for (const requestedAt of [day(3), day(8), day(300)])
    expect(refund({ parts: [part(100, used)], requestedAt })).toMatchObject({
      amount,
      reason,
    });
});

it("7일째까지는 가게가 정한 전액 범위를 쓰고 8일째부터는 들은 만큼 뺀다", () => {
  const policy = refundPolicy({ fullProgress: 30 });
  const at = (requestedAt: Date, used: number) =>
    refund({ policy, requestedAt, parts: [part(100, used)] });
  // 결제한 날은 세지 않고, 7일째 밤 12시 직전까지 포함한다.
  expect(at(day(7, "23:59:59"), 29)).toMatchObject({ amount: 50_000, reason: "full" });
  expect(at(day(8, "00:00:00"), 29)).toMatchObject({ amount: 35_500, reason: "used" });
  expect(at(day(7), 30)).toMatchObject({ amount: 35_000, reason: "used" });
  expect(at(day(8), 0)).toMatchObject({ amount: 50_000, reason: "unused" });
});

it("볼 수 있는 기간이 끝나면 돌려줄 금액이 없지만, 청약철회 기간 안이면 들은 만큼만 뺀다", () => {
  const endsAt = day(5);
  const at = (requestedAt: Date, used: number) =>
    refund({ requestedAt, parts: [part(10, used, { endsAt })] });
  expect(at(day(4), 2).amount).toBe(40_000);
  expect(at(day(6), 0).amount).toBe(50_000);
  expect(at(day(6), 2).amount).toBe(40_000);
  const ended = at(day(8), 0);
  expect(ended).toMatchObject({ amount: 0, reason: "none" });
  expect(refundSummary(ended)).toContain("기간이 끝나");
});

it("쿠폰을 쓴 주문은 정가가 아니라 낸 돈으로 셈한다", () => {
  // 정가 80,000원, 쿠폰 뒤 49,900원, 12차시 가운데 5차시. 1원 아래는 덜 뺀다.
  const quote = refund({ paid: 49_900, parts: [part(12, 5)] });
  expect(quote.deduction).toBe(20_791);
  expect(quote.amount).toBe(29_109);
  expect(refundFormula(quote.lines[0])).toBe("49,900원 ÷ 12차시 × 5차시");
});

it("묶음은 정가 비율로 나누고 클래스마다 들은 만큼 뺀다", () => {
  const quote = refund({
    paid: 100_000,
    parts: [
      part(5, 0, { title: "비싼 클래스", weight: 90_000 }),
      part(50, 50, { title: "짧은 클래스", weight: 30_000 }),
    ],
  });
  expect(quote.lines.map((line) => line.share)).toEqual([75_000, 25_000]);
  expect(quote.amount).toBe(75_000);
  // 정가가 모두 0이면 차시 수로 나눈다.
  expect(
    refund({ parts: [part(3, 3, { weight: 0 }), part(7, 0, { weight: 0 })] }).amount,
  ).toBe(35_000);
});

it("나눈 금액의 합은 언제나 낸 돈과 같고 뺀 돈은 낸 돈을 넘지 않는다", () => {
  for (const amount of [1, 2, 99, 10_001, 49_999])
    for (const weights of [[1, 1, 1], [3, 7], [99_000, 45_000, 1], [0, 5]])
      expect(splitWon(amount, weights).reduce((a, b) => a + b)).toBe(amount);
  for (let used = 0; used <= 7; used++)
    for (const paid of [1, 100, 9_999, 33_333]) {
      const quote = refund({ paid, parts: [part(7, used)] });
      expect(quote.amount + quote.deduction).toBe(paid);
      expect(quote.deduction).toBeLessThanOrEqual((paid * used) / 7);
    }
});

it("이미 돌려준 돈을 빼고, 다 돌려줬으면 0원이다", () => {
  const parts = [part(10, 3)];
  expect(refund({ refunded: 10_000, parts })).toMatchObject({ amount: 25_000, max: 40_000 });
  expect(refund({ refunded: 40_000, parts })).toMatchObject({ amount: 0, reason: "settled" });
  expect(refund({ refunded: 10_000 })).toMatchObject({ amount: 40_000, reason: "unused" });
});

it("차시가 없는 클래스는 전액이고, 센 차시가 전체보다 많아도 넘치지 않는다", () => {
  expect(refund({ parts: [part(0, 0)] }).amount).toBe(50_000);
  expect(refund({ parts: [] }).amount).toBe(50_000);
  expect(refund({ parts: [part(3, 5)] }).amount).toBe(0);
});

it("기준보다 손님에게 불리한 설정은 받지 않고 넉넉한 설정은 받는다", () => {
  expect(refundPolicy({ windowDays: 0, fullProgress: -5 })).toEqual({
    windowDays: 7,
    fullProgress: 0,
  });
  expect(refundPolicy({ windowDays: 30, fullProgress: 200 })).toEqual({
    windowDays: 30,
    fullProgress: 100,
  });
  for (const unit of ["주", "차시"] as const)
    expect(refundPolicyLines(refundPolicy(), unit).join()).not.toContain("%");
  expect(refundPolicyLines(refundPolicy({ windowDays: 14, fullProgress: 20 }), "주")[1]).toContain(
    "14일 이내에 환불을 신청하고 수업이 끝난 주의 비율이 20% 미만",
  );
});

it("관리자는 계산보다 적게 줄 수 없고, 늘리려면 이유를 적어야 한다", () => {
  const quote = { amount: 30_000, max: 50_000 };
  expect(checkRefundAmount(quote, 30_000, "")).toBeNull();
  expect(checkRefundAmount(quote, 29_999, "이유 있음")).toContain("적게");
  expect(checkRefundAmount(quote, 40_000, " ")).toContain("이유");
  expect(checkRefundAmount(quote, 40_000, "영상이 끊겼음")).toBeNull();
  expect(checkRefundAmount(quote, 50_001, "이유 있음")).toContain("50,000원까지");
  expect(checkRefundAmount({ amount: 0, max: 50_000 }, 0, "이유 있음")).toContain("0원");
});

/** 화요일 저녁 8시부터 두 시간씩 8주. 3월 23일은 쉰다. */
const cohort = {
  startsAt: new Date("2027-03-09T20:00:00+09:00"),
  weeks: 8,
  liveMinutes: 120,
  skipDates: ["2027-03-23"],
};
const kst = (text: string) => new Date(`${text}+09:00`);
const early = kst("2027-02-10T12:00:00");
const live = (requestedAt: Date, boughtAt = early, paid = 680_000) =>
  calculateRefund({
    paid,
    refunded: 0,
    paidAt: boughtAt,
    requestedAt,
    parts: [
      { ...weeksToRefund(cohort, boughtAt, requestedAt), title: "포스터 스튜디오 4기", unit: "주", weight: 1, endsAt: null },
    ],
    policy: refundPolicy(),
  });

it.each([
  ["결제하고 바로", "2027-02-10T12:01:00", 0, 680_000, "unused"],
  ["첫 라이브 직전", "2027-03-09T19:59:59", 0, 680_000, "unused"],
  ["첫 라이브를 하는 동안", "2027-03-09T21:59:59", 0, 680_000, "unused"],
  ["첫 라이브가 끝난 때", "2027-03-09T22:00:00", 1, 595_000, "used"],
  ["둘째 라이브가 끝난 때", "2027-03-16T22:00:00", 2, 510_000, "used"],
  ["쉬는 주", "2027-03-23T23:00:00", 2, 510_000, "used"],
  ["셋째 라이브 직전", "2027-03-30T19:00:00", 2, 510_000, "used"],
  ["셋째 라이브가 끝난 때", "2027-03-30T22:00:00", 3, 425_000, "used"],
  ["마지막 라이브 직전", "2027-05-04T19:00:00", 7, 85_000, "used"],
  ["모두 끝난 뒤", "2027-05-04T22:00:00", 8, 0, "none"],
] as const)("기수제는 %s 지난 주만큼만 뺀다", (_, time, used, amount, reason) => {
  const quote = live(kst(time));
  expect(quote).toMatchObject({ amount, reason, lines: [{ used, total: 8 }] });
});

it("시작한 뒤에 자리를 받아 들어온 사람은 결제할 때 남은 주로 셈한다", () => {
  // 두 주가 끝난 뒤에 결제했다. 남은 여섯 주로 나눈다.
  const joined = kst("2027-03-18T12:00:00");
  expect(live(kst("2027-03-18T12:05:00"), joined).amount).toBe(680_000);
  const later = live(kst("2027-03-31T09:00:00"), joined, 600_000);
  expect(later.amount).toBe(500_000);
  expect(refundFormula(later.lines[0])).toBe("600,000원 ÷ 6주 × 1주");
  expect(live(kst("2027-06-01T09:00:00"), joined)).toMatchObject({ amount: 0, reason: "none" });
});

it("기수제 글은 주로 말하고 계산과 같은 식을 쓴다", () => {
  const quote = live(kst("2027-03-31T09:00:00"));
  expect(refundFormula(quote.lines[0])).toBe("680,000원 ÷ 8주 × 3주");
  expect(refundSummary(quote)).toBe("낸 금액에서 수업이 끝난 주만큼만 빼고 돌려드립니다.");
  expect(refundSummary(live(kst("2027-06-01T09:00:00")))).toContain("라이브가 모두 끝나");
  const text = refundPolicyLines(refundPolicy(), "주").join("\n");
  expect(text).toContain("첫 실시간 수업이 끝나기 전에 환불을 신청하면 전액");
  expect(text).toContain("결석한 수업은 포함하고 휴강은 제외합니다.");
  expect(text).not.toContain("차시");
});
