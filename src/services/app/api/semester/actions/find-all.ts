"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentSemester } from "@/server/course";
import { cohortRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _findAll(): Promise<Types.SemesterView[]> {
  return courseAction(async () => {
    const actor = await requireCustomer();
    return (await cohortRepository.findSemesters(actor.id)).map(
      presentSemester,
    );
  });
}
export const findAll = createAction(_findAll);
