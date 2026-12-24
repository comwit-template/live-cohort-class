"use client";
import { ToolbarEditor } from "@/lib/components/ui/toolbar-editor";
import { Textarea } from "@/lib/components/ui/textarea";
import { TextField } from "@/lib/components/ui/text-field";
import { AdminSection } from "@/services/admin/_components";
import { ImageUpload } from "@/services/admin/page/courses/image-upload";
import type { CourseInput } from "@/services/admin/state/courses";
import type { ImageAsset } from "@/lib/image";
export function DescriptionSection(props: {
  draft: CourseInput;
  busy: boolean;
  onChange(patch: Partial<CourseInput>): void;
  onThumbnail(image: ImageAsset | null): void;
  onScene(image: ImageAsset | null): void;
}) {
  return (
    <>
      <AdminSection title="사진">
        <ImageUpload
          label="목록과 상세 맨 위 (3:2)"
          previewClassName="aspect-[3/2] w-48 rounded-control object-cover"
          folder="courses"
          value={props.draft.thumbnail}
          onChange={props.onThumbnail}
          disabled={props.busy}
        />
        <ImageUpload
          label="수업 장면 (3:2)"
          folder="courses"
          previewClassName="aspect-[3/2] w-48 rounded-control object-cover"
          value={props.draft.scene}
          onChange={props.onScene}
          disabled={props.busy}
        />
      </AdminSection>
      <AdminSection title="소개">
        <ToolbarEditor
          aria-label="강의 소개"
          defaultValue={props.draft.description}
          value={props.draft.description}
          onChange={(description) => props.onChange({ description })}
        />
      </AdminSection>
      <AdminSection title="환불 기준">
        <TextField label="환불 기준" helperText="상세와 신청 화면에 그대로 나옵니다.">
          <Textarea
            value={props.draft.refundPolicy}
            rows={4}
            maxLength={2000}
            onChange={(e) => props.onChange({ refundPolicy: e.target.value })}
          />
        </TextField>
      </AdminSection>
    </>
  );
}
