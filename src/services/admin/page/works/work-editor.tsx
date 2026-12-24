"use client";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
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
import { ImageUpload } from "@/services/admin/page/courses/image-upload";
import { courseText } from "@/lib/ui-text";
import type { CourseSummary, WorkDraft } from "@/services/admin/state/works";
export function WorkEditor(props: {
  open: boolean;
  draft: WorkDraft;
  courses: CourseSummary[];
  busy: boolean;
  error: string | null;
  onChange(patch: Partial<WorkDraft>): void;
  onSave(): void;
  onClose(): void;
}) {
  const d = props.draft;
  return (
    <Dialog
      open={props.open}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{d.id ? "작업 수정" : "작업 올리기"}</DialogTitle>
          <DialogDescription>
            만든 사람에게 공개해도 되는지 먼저 확인해 주세요.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            props.onSave();
          }}
        >
          <ImageUpload
            label="작업 사진 (세로 2:3)"
            folder="works"
            previewClassName="aspect-[2/3] w-28 object-cover"
            value={d.image}
            onChange={(image) => props.onChange({ image })}
            disabled={props.busy}
          />
          <TextField label="제목" required>
            <Input
              value={d.title}
              maxLength={80}
              onChange={(e) => props.onChange({ title: e.target.value })}
              required
            />
          </TextField>
          <TextField label="만든 사람" helperText="비우면 나오지 않습니다.">
            <Input
              value={d.caption}
              maxLength={80}
              onChange={(e) => props.onChange({ caption: e.target.value })}
            />
          </TextField>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="과정">
              <Select
                value={d.courseId ?? "none"}
                onValueChange={(value) =>
                  props.onChange({ courseId: value === "none" ? null : value })
                }
              >
                <SelectTrigger className="w-full" aria-label="과정">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">없음</SelectItem>
                  {props.courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TextField>
            <TextField label="순서" helperText="작을수록 먼저 붙습니다.">
              <Input
                type="number"
                min={0}
                max={1000}
                value={d.position}
                onChange={(e) =>
                  props.onChange({
                    position: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </TextField>
          </div>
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
            <Button type="submit" disabled={props.busy}>
              {props.busy ? "저장 중…" : courseText.save}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
