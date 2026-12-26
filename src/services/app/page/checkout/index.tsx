"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCheckout, type ItemType } from "@/services/app/state/checkout";
import { sampleCourse } from "@/lib/course-mode";
import { siteText } from "@/lib/ui-text";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Alert } from "@/lib/components/ui/alert";
import { RefundRules } from "@/services/app/_components/refund-estimate";
import { CheckoutBodyBones } from "./skeleton";
import { CohortPicker } from "./cohort-picker";
import { CoursePhoto } from "./course-photo";
import { ContactFields, emptyContact } from "./contact-fields";
import { WaitForm } from "./wait-form";

export { CheckoutSkeleton } from "./skeleton";

// `/checkout/course/[id]?cohort=` · `/checkout/product/[id]` 공용. 읽는 상태: useCheckout quote(.load — 기수나 쿠폰이 바뀌면 다시 받는다),
// checkout, mounted, isSaving, error. 신청할 수 없는 기수면 서버가 quote.blocked 로 까닭을 알려 주고, 대기할 수 있으면 대기 신청을 보여 준다.
// 흐름: 무료(quote.requiresContact) → 연락처 → prepare → continueUrl. 유료 → prepare → mount(토스 위젯) → pay.
export default function Checkout({
  itemType,
  itemId,
}: {
  itemType: ItemType;
  itemId: string;
}) {
  const router = useRouter();
  const [cohortId, setCohortId] = useState(useSearchParams().get("cohort"));
  const [couponInput, setCouponInput] = useState("");
  const [contact, setContact] = useState(emptyContact);
  const checkout = useCheckout((state) => ({
    quote: state.quote.load({
      itemType,
      itemId,
      cohortId,
      couponCode: state.couponCode,
    }),
    couponCode: state.couponCode,
    checkout: state.checkout,
    mounted: state.mounted,
    isSaving: state.isSaving,
    error: state.error,
    actions: state.actions,
  }));
  const quote = checkout.quote;
  const data = quote.data;
  const actions = checkout.actions;
  const isCourse = itemType === "course";
  const backHref = isCourse ? `/courses/${itemId}` : `/products/${itemId}`;

  // 화면을 떠나면 준비된 주문·위젯을 비운다(다른 과정 결제에 옛 주문이 섞이지 않도록).
  // actions 는 ref 로 들고 있어 재렌더마다 cleanup 이 돌아 위젯을 지우는 일이 없다.
  const actionsRef = useRef(actions);
  useEffect(() => {
    actionsRef.current = actions;
  }, [actions]);
  useEffect(() => () => actionsRef.current.clear(), []);

  const requiresContact = !!data?.requiresContact;
  const contactReady =
    !requiresContact ||
    (contact.name.trim() !== "" && contact.email.trim() !== "");
  const startPayment = async () => {
    const prepared = await actions.prepare({
      itemType,
      itemId,
      cohortId,
      contact: requiresContact ? contact : null,
    });
    if (!prepared) return;
    if (prepared.free) {
      router.push(prepared.continueUrl);
      return;
    }
    await actions.mount();
  };

  const canApply = !!data && !data.alreadyEnrolled && !data.blocked;
  return (
    <main className="sem-wrap grid gap-x-20 gap-y-10 pt-8 pb-28 md:pt-16 lg:grid-cols-[minmax(0,1fr)_440px]">
      <div className="min-w-0">
        <Link href={backHref} className="sem-link text-label">
          {isCourse ? "과정으로 돌아가기" : siteText.pages["product-detail"]}
        </Link>
        <h1 className="sem-h1 mt-4 md:!text-[64px]">
          {data?.itemTitle ?? siteText.pages["checkout"]}
        </h1>
        {isCourse ? (
          <CohortPicker
            courseId={itemId}
            cohort={data?.cohort ?? null}
            onChange={(id) => {
              actions.clear();
              setCohortId(id);
            }}
          />
        ) : null}

        {quote.isError ? (
          // 쿠폰 형식 오류는 서버 검증에서 바로 던지므로 여기로 온다. 쿠폰을 지워 되돌릴 수 있어야 한다.
          <div className="mt-10 flex flex-col items-start gap-4">
            <p className="text-body text-destructive">{quote.error}</p>
            {checkout.couponCode ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCouponInput("");
                  actions.setCoupon("");
                }}
              >
                쿠폰 제거
              </Button>
            ) : sampleCourse ? (
              <Link href="/courses" className="sem-btn">
                과정 목록 보기
              </Link>
            ) : (
              <Link href="/login" className="sem-btn">
                {siteText.pages["login"]}
              </Link>
            )}
          </div>
        ) : quote.isLoading || !data ? (
          <CheckoutBodyBones />
        ) : data.alreadyEnrolled ? (
          <div className="mt-10">
            <p className="text-[20px] font-semibold tracking-[-0.03em]">
              {isCourse ? "이미 신청한 과정입니다." : "이미 구매한 상품입니다."}
            </p>
            <Link
              href={isCourse ? "/account/courses" : "/account/products"}
              className="sem-btn mt-5"
            >
              {siteText.pages[isCourse ? "my-courses" : "my-products"]}
            </Link>
          </div>
        ) : data.blocked ? (
          data.cohort?.canWait ? (
            <WaitForm key={data.cohort.id} cohort={data.cohort} />
          ) : (
            <p className="mt-10 text-[20px] font-semibold tracking-[-0.03em]">
              {data.blocked}
            </p>
          )
        ) : (
          <div className="mt-12 space-y-10 border-t border-[color:var(--line-strong)] pt-8">
            {requiresContact ? (
              <ContactFields value={contact} onChange={setContact} />
            ) : null}
            {data.refundLines.length || data.refundPolicy ? (
              <section>
                <h2 className="text-[20px] font-bold tracking-[-0.03em]">
                  환불 기준
                </h2>
                <div className="mt-3 max-w-[36em] text-body leading-relaxed text-soft-foreground">
                  <RefundRules
                    lines={data.refundLines}
                    extra={data.refundPolicy}
                  />
                </div>
              </section>
            ) : null}
            {/* 토스 결제위젯 자리. mount() 가 그리기 전엔 비어 있다(항상 렌더). */}
            <div>
              <div id="payment-method" />
              <div id="agreement" />
            </div>
          </div>
        )}
      </div>

      <div>
        {isCourse ? <CoursePhoto courseId={itemId} /> : null}
        {canApply ? (
          <>
            {/* 쿠폰으로 0원이 되어도 제거해 되돌릴 수 있게 늘 보인다. */}
            <section className="mb-6" hidden={sampleCourse}>
              <div className="flex gap-2">
                <Input
                  placeholder="쿠폰 코드"
                  aria-label="쿠폰 코드"
                  value={couponInput}
                  onChange={(event) => setCouponInput(event.target.value)}
                  disabled={checkout.mounted}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={checkout.mounted || checkout.isSaving}
                  onClick={() => actions.setCoupon(couponInput)}
                >
                  적용
                </Button>
              </div>
              {data.couponError ? (
                <p className="mt-2 text-body-sm text-destructive">
                  {data.couponError}
                </p>
              ) : null}
            </section>
            {data.discount + data.couponDiscount > 0 ? (
              <dl className="mb-4 grid grid-cols-[1fr_auto] gap-y-2 text-body">
                <dt>정가</dt>
                <dd>{data.listPriceLabel}</dd>
                {data.couponCode ? (
                  <>
                    <dt>쿠폰 {data.couponCode}</dt>
                    <dd>−{data.couponDiscountLabel}</dd>
                  </>
                ) : null}
              </dl>
            ) : null}
            <p className="text-[40px] leading-none font-bold tracking-[-0.045em]">
              {data.totalLabel}
            </p>
            {sampleCourse ? (
              <p className="mt-4 text-body text-soft-foreground">
                {isCourse
                  ? "이 브라우저의 ‘내 학기’에만 저장합니다. 실제 수강 신청이나 결제는 없습니다."
                  : "이 브라우저에만 저장합니다. 실제 주문이나 결제는 없습니다."}
              </p>
            ) : null}
            {checkout.error ? (
              <Alert tone="destructive" className="mt-5">
                {checkout.error}
              </Alert>
            ) : null}
            {checkout.mounted && checkout.checkout ? (
              <Button
                variant="plain"
                size="none"
                className="sem-btn mt-6 w-full"
                data-point
                disabled={checkout.isSaving}
                onClick={() => actions.pay()}
              >
                {data.totalLabel} 결제하기
              </Button>
            ) : (
              <Button
                variant="plain"
                size="none"
                className="sem-btn mt-6 w-full"
                data-point
                disabled={checkout.isSaving || !contactReady}
                onClick={startPayment}
              >
                {sampleCourse
                  ? isCourse
                    ? "수강 신청 체험하기"
                    : "구매 체험하기"
                  : data.isFree
                    ? "무료로 신청하기"
                    : "결제 수단 선택하기"}
              </Button>
            )}
          </>
        ) : null}
      </div>
    </main>
  );
}
