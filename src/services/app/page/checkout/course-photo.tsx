"use client";
import { useCatalog } from "@/services/app/state/catalog";
import { Photo } from "@/services/app/_components/photo";

/** 넓은 화면에서 신청하는 과정을 사진으로 한 번 더 확인한다. */
export function CoursePhoto({ courseId }: { courseId: string }) {
  const image = useCatalog((state) => state.detail.load(courseId)).data
    ?.thumbnail;
  return image ? (
    <Photo image={image} ratio="3 / 2" className="mb-8 max-lg:hidden" />
  ) : null;
}
