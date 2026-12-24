"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** 글자로만 고르는 줄. 휴대폰에서 옆으로 넘칠 때 고른 것이 화면 밖에 있으면 보이는 데까지 옮긴다. */
export function ChoiceRow({
  label,
  selected,
  className,
  children,
}: {
  label: string;
  selected: string | null | undefined;
  className?: string;
  children: ReactNode;
}) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current;
    const button = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!el || !button) return;
    const start = button.offsetLeft - el.offsetLeft;
    if (start < el.scrollLeft || start + button.offsetWidth > el.scrollLeft + el.clientWidth)
      el.scrollTo({ left: start - (el.clientWidth - button.offsetWidth) / 2 });
  }, [selected]);
  return (
    <div ref={row} role="group" aria-label={label} className={cn("sem-choice", className)}>
      {children}
    </div>
  );
}
