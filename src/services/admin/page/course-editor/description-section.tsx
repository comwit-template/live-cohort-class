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
          aria-label="과정 소개"
          defaultValue={props.draft.description}
          value={props.draft.description}
          onChange={(description) => props.onChange({ description })}
        />
      </AdminSection>
      <AdminSection title="환불 추가 조건">
        <TextField
          label="더 넉넉하게 돌려주는 조건"
          helperText="기본 환불 기준은 상세와 신청 화면에 자동으로 나옵니다. 그보다 더 돌려줄 때만 적으면 아래에 덧붙습니다. 계산은 바뀌지 않으니 승인할 때 금액을 직접 늘려주세요."
        >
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
