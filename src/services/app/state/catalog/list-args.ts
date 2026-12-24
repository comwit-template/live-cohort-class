import type { ListArgs } from "./types";
/** 홈, 시간표처럼 과정을 모두 보여 주는 화면이 함께 쓰는 조회. 인자가 같아 한 번만 받는다. */
export const ALL_COURSES: ListArgs = {
  filter: { search: "", category: "", level: "", sort: "latest" },
  pageable: { page: 1, limit: 24 },
};
