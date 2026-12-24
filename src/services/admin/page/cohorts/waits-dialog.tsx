"use client";
import { Button } from "@/lib/components/ui/button";
import { Badge } from "@/lib/components/ui/badge";
import { Alert } from "@/lib/components/ui/alert";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { Skeleton } from "@/lib/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/lib/components/ui/dialog";
import type { AdminCohortView, WaitView } from "@/lib/course";
/** 대기자에게 자리를 내준다. 내준 자리는 48시간 동안 그 사람만 쓸 수 있고 정원에 들어간다. */
export function WaitsDialog(props: {
  cohort: AdminCohortView | null;
  waits: WaitView[];
  loading: boolean;
  busy: boolean;
  error: string | null;
  onOffer(id: string): void;
  onCancel(id: string): void;
  onClose(): void;
}) {
  const cohort = props.cohort;
  return (
    <Dialog
      open={!!cohort}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {cohort ? `${cohort.courseTitle} ${cohort.name} 대기` : "대기"}
          </DialogTitle>
          <DialogDescription>
            {cohort
              ? `정원 ${cohort.capacity}명 중 ${cohort.remaining}자리가 비어 있습니다.`
              : ""}
          </DialogDescription>
        </DialogHeader>
        {props.error ? <Alert tone="destructive">{props.error}</Alert> : null}
        {props.loading ? (
          <Skeleton className="h-24 w-full" />
        ) : props.waits.length ? (
          <ul className="divide-y divide-border">
            {props.waits.map((wait) => (
              <li
                key={wait.id}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <span className="w-6 text-body-sm tabular-nums text-muted-foreground">
                  {wait.order ?? "—"}
                </span>
                <div className="min-w-40 flex-1">
                  <p className="text-body-sm font-semibold">{wait.name}</p>
                  <p className="text-caption text-muted-foreground">
                    {[wait.phone, wait.email, wait.queuedLabel]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <Badge
                  variant={wait.status === "offered" ? "success" : "secondary"}
                >
                  {wait.offerExpiresLabel
                    ? `${wait.offerExpiresLabel}까지`
                    : wait.statusLabel}
                </Badge>
                {wait.status === "waiting" || wait.status === "offered" ? (
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      onClick={() => props.onOffer(wait.id)}
                      disabled={
                        props.busy ||
                        (!cohort?.remaining && !wait.offerExpiresLabel)
                      }
                    >
                      {wait.offerExpiresLabel ? "시간 늘리기" : "자리 주기"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => props.onCancel(wait.id)}
                      disabled={props.busy}
                    >
                      취소
                    </Button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState className="py-8" title="기다리는 사람이 없습니다" />
        )}
      </DialogContent>
    </Dialog>
  );
}
