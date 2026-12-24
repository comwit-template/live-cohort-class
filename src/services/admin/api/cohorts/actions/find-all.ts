"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentAdminCohort } from "@/server/course";
import { cohortRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _findAll(): Promise<Types.AdminCohortView[]> {
  return courseAction(async () => {
    await requireAdmin();
    return (await cohortRepository.findAll()).map(presentAdminCohort);
  });
}
export const findAll = createAction(_findAll);
