"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentWork } from "@/server/course";
import { contentRepository } from "@/server/repository";
async function _works(): Promise<Types.WorkView[]> {
  return courseAction(async () =>
    (await contentRepository.findWorks(true)).map(presentWork),
  );
}
export const works = createAction(_works);
