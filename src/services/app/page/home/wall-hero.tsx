"use client";
import { ALL_COURSES, useCatalog } from "@/services/app/state/catalog";
import { useContent } from "@/services/app/state/content";
import { Wall } from "./wall";
import { nextOpening } from "./next-opening";

export function WallHero() {
  const content = useContent((state) => ({
    banners: state.banners.suspend(),
    works: state.works.suspend(),
  }));
  const courses = useCatalog((state) => state.list.suspend(ALL_COURSES)).data
    .items;
  const banner = content.banners.data[0] ?? null;
  const works = content.works.data;
  // 작업 수가 바뀌면 벽을 처음부터 다시 붙인다.
  return (
    <Wall
      key={works.length}
      banner={banner}
      works={works}
      next={nextOpening(courses)}
    />
  );
}
