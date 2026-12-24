"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentWork } from "@/server/course";
import { contentRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _findAll(): Promise<Types.WorkView[]> {
  return courseAction(async () => {
    await requireAdmin();
    return (await contentRepository.findWorks()).map(presentWork);
  });
}
export const findAll = createAction(_findAll);
