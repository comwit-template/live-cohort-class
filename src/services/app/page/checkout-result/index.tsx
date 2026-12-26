"use client";
import { sampleCourse } from "@/lib/course-mode";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useOrders } from "@/services/app/state/orders";
import { siteText, courseText } from "@/lib/ui-text";
import { Skeleton } from "@/lib/components/ui/skeleton";

// 빈 깡통. 파생 프로젝트에서 섹션 파일로 나눠 채운다(page.ai.md).
// 토스 successUrl/failUrl 핸들러가 `?payment=success|review|failed&order=<id>` 로 보낸다(server/course/handlers.ts).
// 읽는 상태: useSearchParams(Suspense 필수) + useOrders detail(.load(order)) — order 가 있을 때만.
const MESSAGES = {
  success: "결제가 완료되었습니다.",
  review: "결제 확인 중입니다. 잠시 뒤 결제 내역에서 상태를 확인해 주세요.",
  failed: "결제가 완료되지 않았습니다. 다시 시도해 주세요.",
} as const;
export default function CheckoutResult() {
  return (
    <main className="sem-wrap pt-12 pb-32 md:pt-24">
      <h1 className="sem-h2 text-balance">
        {siteText.pages["checkout-result"]}
      </h1>
      <Suspense fallback={<ResultBones />}>
        <ResultBody />
      </Suspense>
    </main>
  );
}

function ResultBody() {
  const params = useSearchParams();
  const payment = params.get("payment");
  const orderId = params.get("order");
  const orders = useOrders((state) => ({
    detail: orderId ? state.detail.load(orderId) : state.detail,
  }));
  const order =
    orderId && orders.detail.data?.id === orderId ? orders.detail.data : null;
  function resultMessage() {
    if (sampleCourse) return "수강 신청 체험에서는 실제 결제가 없습니다.";
    if (order?.status === "confirmed") {
      if (!order.total)
        return order.itemType === "course"
          ? "무료 수강 신청을 마쳤습니다."
          : "무료 주문을 마쳤습니다.";
      return order.enrollmentId && order.courseId
        ? MESSAGES.success + " ‘내 학기’에서 수업 일정을 확인할 수 있습니다."
        : MESSAGES.success;
    }
    if (order && order.status !== "pending") return order.statusLabel;
    if (payment === "failed") return MESSAGES.failed;
    if (
      payment === "review" ||
      (payment === "success" &&
        orderId &&
        (order || orders.detail.isLoading) &&
        !orders.detail.isError)
    )
      return MESSAGES.review;
    return "결제 결과를 확인할 수 없습니다.";
  }
  return (
    <>
      <p className="mt-6 text-body">{resultMessage()}</p>
      {orderId ? (
        orders.detail.isError ? (
          <p className="mt-4 text-body-sm text-destructive">
            {orders.detail.error}
          </p>
        ) : orders.detail.isLoading ? (
          <ResultBones />
        ) : !order ? null : (
          <section className="mt-4">
            <p className="text-body-sm text-muted-foreground">
              {order.displayNumber} · {order.itemTypeLabel}
            </p>
            <p className="text-title-md">{order.itemTitle}</p>
            <p className="text-body">
              {order.totalLabel} · {order.statusLabel} · {order.paymentLabel}
            </p>
            <p className="mt-3 flex gap-3 text-body-sm">
              {order.enrollmentId && order.courseId ? (
                <Link href="/account/courses" className="sem-btn">
                  {siteText.pages["my-courses"]}
                </Link>
              ) : null}
              {order.purchaseId ? (
                <Link href="/account/products" className="underline">
                  {siteText.pages["my-products"]}
                </Link>
              ) : null}
              <Link href={`/account/orders/${order.id}`} className="underline">
                {siteText.pages["order-detail"]}
              </Link>
            </p>
          </section>
        )
      ) : null}
      <p className="mt-8 flex gap-3 text-body-sm">
        <Link href="/account/orders" className="underline">
          {siteText.pages["orders"]}
        </Link>
        <Link href="/courses" className="underline">
          {siteText.pages["courses"]}
        </Link>
      </p>
    </>
  );
}

/** 결과 본문 뼈대 — 쿼리스트링을 읽는 동안과 주문을 처음 받는 동안 같은 자리를 잡는다. */
function ResultBones() {
  return (
    <div aria-busy="true" className="mt-4 space-y-2">
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="mt-4 h-9 w-36" />
    </div>
  );
}
