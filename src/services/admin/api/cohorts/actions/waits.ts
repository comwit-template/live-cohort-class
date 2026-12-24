"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import * as input from "@/lib/course";
import { courseAction, presentWait } from "@/server/course";
import { cohortRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _waits(cohortId: string): Promise<Types.WaitView[]> {
  return courseAction(async () => {
    await requireAdmin();
    return (await cohortRepository.findWaits(input.entityId.parse(cohortId))).map(presentWait);
  });
}
export const waits = createAction(_waits);
