"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { TimePicker } from "@/lib/components/ui/time-picker";
import { Switch } from "@/lib/components/ui/switch";
import { Alert } from "@/lib/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/lib/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/lib/components/ui/select";
import { courseText } from "@/lib/ui-text";
import {
  kstTime,
  shortDay,
  weekStarts,
  weekday,
  type CohortInput,
  type CourseSummary,
} from "@/lib/course";
export function CohortEditor(props: {
  open: boolean;
  draft: CohortInput;
  courses: CourseSummary[];
  busy: boolean;
  error: string | null;
  onChange(patch: Partial<CohortInput>): void;
  onSave(): void;
  onClose(): void;
}) {
  const d = props.draft;
  const [skip, setSkip] = useState("");
  const course = props.courses.find((item) => item.id === d.courseId);
  const first = d.startsAt ? kstTime(d.startsAt) : null;
  // 저장하기 전에 주차 날짜를 눈으로 확인한다.
  const dates =
    first && !Number.isNaN(first.getTime()) && course
      ? weekStarts(first, course.weekCount, d.skipDates)
      : [];
  return (
    <Dialog
      open={props.open}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{d.id ? "기수 수정" : "기수 만들기"}</DialogTitle>
          <DialogDescription>
            모든 날짜와 시각은 한국 시간입니다.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            props.onSave();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="과정" required>
              <Select
                value={d.courseId || undefined}
                onValueChange={(courseId) => props.onChange({ courseId })}
              >
                <SelectTrigger className="w-full" aria-label="과정">
                  <SelectValue placeholder="과정 선택" />
                </SelectTrigger>
                <SelectContent>
                  {props.courses.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TextField>
            <TextField label="기수 이름" required>
              <Input
                value={d.name}
                maxLength={40}
                placeholder="4기"
                onChange={(e) => props.onChange({ name: e.target.value })}
                required
              />
            </TextField>
            <TextField
              label="첫 라이브 날"
              helperText="다음 주부터 같은 요일, 같은 시각"
              required
            >
              <Input
                type="date"
                value={d.startsAt.slice(0, 10)}
                onChange={(e) =>
                  props.onChange({
                    startsAt: e.target.value
                      ? `${e.target.value}T${d.startsAt.slice(11, 16) || "20:00"}`
                      : "",
                  })
                }
              />
            </TextField>
            <TextField label="시작 시각" required>
              <TimePicker
                value={d.startsAt.slice(11, 16)}
                disabled={!d.startsAt}
                onChange={(time) =>
                  props.onChange({ startsAt: `${d.startsAt.slice(0, 10)}T${time}` })
                }
              />
            </TextField>
            <TextField label="정원" required>
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                max={1000}
                value={d.capacity}
                onChange={(e) =>
                  props.onChange({ capacity: Number(e.target.value) || 0 })
                }
                required
              />
            </TextField>
            <TextField label="모집 첫날" helperText="0시에 열림" required>
              <Input
                type="date"
                value={d.enrollFrom}
                onChange={(e) => props.onChange({ enrollFrom: e.target.value })}
              />
            </TextField>
            <TextField
              label="모집 마지막 날"
              helperText="그날 밤 12시에 닫힘"
              required
            >
              <Input
                type="date"
                value={d.enrollUntil}
                onChange={(e) =>
                  props.onChange({ enrollUntil: e.target.value })
                }
              />
            </TextField>
          </div>
          <div className="space-y-2">
            <div className="flex items-end gap-2">
              <TextField
                label="쉬는 날"
                helperText="라이브 날과 겹치면 그 주를 건너뛰고 한 주씩 밀립니다."
                className="flex-1"
              >
                <Input
                  type="date"
                  value={skip}
                  onChange={(e) => setSkip(e.target.value)}
                />
              </TextField>
              <Button
                type="button"
                variant="outline"
                className="mb-6"
                disabled={!skip || d.skipDates.includes(skip)}
                onClick={() => {
                  props.onChange({ skipDates: [...d.skipDates, skip].sort() });
                  setSkip("");
                }}
              >
                추가
              </Button>
            </div>
            {d.skipDates.length ? (
              <div className="flex flex-wrap gap-2">
                {d.skipDates.map((day) => (
                  <Button
                    key={day}
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label={`${day} 빼기`}
                    onClick={() =>
                      props.onChange({
                        skipDates: d.skipDates.filter((item) => item !== day),
                      })
                    }
                  >
                    {shortDay(day)}
                    <X className="size-3" aria-hidden="true" />
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
          {dates.length ? (
            <ol className="flex flex-wrap gap-x-4 gap-y-1 rounded-control bg-muted px-3 py-2 text-body-sm tabular-nums">
              {dates.map((date, index) => (
                <li key={index}>
                  <span className="text-muted-foreground">{index + 1}주</span>{" "}
                  {shortDay(date)} {weekday(date)}
                </li>
              ))}
            </ol>
          ) : null}
          <TextField
            label="라이브 접속 주소"
            helperText="신청을 마친 사람의 내 학기에만 나옵니다."
          >
            <Input
              type="url"
              value={d.liveUrl}
              maxLength={500}
              placeholder="https://"
              onChange={(e) => props.onChange({ liveUrl: e.target.value })}
            />
          </TextField>
          <label className="flex items-center gap-2 text-body-sm">
            <Switch
              checked={d.visible}
              onCheckedChange={(visible) => props.onChange({ visible })}
            />
            공개
          </label>
          {props.error ? <Alert tone="destructive">{props.error}</Alert> : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={props.onClose}
              disabled={props.busy}
            >
              {courseText.close}
            </Button>
            <Button
              type="submit"
              disabled={
                props.busy ||
                !d.courseId ||
                !d.startsAt ||
                !d.enrollFrom ||
                !d.enrollUntil
              }
            >
              {props.busy ? "저장 중…" : courseText.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
