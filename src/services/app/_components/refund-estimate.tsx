"use client";

import type { RefundQuoteView } from "@/lib/course";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/lib/components/ui/accordion";

const used = {
  주: "지난 주만큼 빼는 금액",
  차시: "들은 만큼 빼는 금액",
  파일: "내려받은 만큼 빼는 금액",
};
/** 돌려받을 금액과 계산한 방법. 관리자가 보는 계산과 같다. 순수 UI. */
export function RefundEstimate({ quote }: { quote: RefundQuoteView }) {
  return (
    <div>
      <dl className="grid grid-cols-[1fr_auto] gap-y-2.5 text-body [&_dd]:text-right [&_dd]:tabular-nums">
        <dt className="text-soft-foreground">낸 금액</dt>
        <dd>{quote.paidLabel}</dd>
        {quote.lines.map((line, index) => (
          <div key={index} className="contents">
            <dt className="min-w-0 pr-6 text-soft-foreground">
              {quote.lines.length > 1 ? (
                <span className="block break-keep">{line.title}</span>
              ) : (
                <span className="block">{used[quote.unit]}</span>
              )}
              <span className="block text-body-sm break-keep">
                {line.formula}
              </span>
            </dt>
            <dd>{line.deductionLabel}</dd>
          </div>
        ))}
        {quote.refunded ? (
          <>
            <dt className="text-soft-foreground">이미 돌려드린 금액</dt>
            <dd>−{quote.refundedLabel}</dd>
          </>
        ) : null}
        <dt className="border-t border-border pt-4 text-[17px] font-semibold">
          돌려받을 금액
        </dt>
        <dd className="border-t border-border pt-4 text-[22px] font-bold tracking-tight">
          {quote.amountLabel}
        </dd>
      </dl>
      <p className="mt-2 text-body-sm break-keep">{quote.summary}</p>
    </div>
  );
}

type Rules = { lines: string[]; extra: string };
/** 계산에서 나온 환불 기준을 먼저 보이고, 학교가 덧붙인 조건을 그 아래 둔다. 상세, 결제, 주문에 같은 글이 나온다. */
export function RefundRules({ lines, extra }: Rules) {
  return (
    <>
      <ul className="grid list-disc gap-1.5 pl-5 break-keep">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {extra ? <p className="mt-3 whitespace-pre-line">{extra}</p> : null}
    </>
  );
}

/** 주문 화면에서 접어 두는 환불 기준. */
export function RefundPolicy(props: Rules) {
  return (
    <Accordion type="single" collapsible className="mt-4 border-y border-border">
      <AccordionItem value="policy">
        <AccordionTrigger>환불 기준</AccordionTrigger>
        <AccordionContent>
          <RefundRules {...props} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
