"use server";
import { createAction } from "@/lib/utils";
import * as input from "@/lib/course";
import { courseAction } from "@/server/course";
import { cohortRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _cancelWait(id: string): Promise<void> {
  return courseAction(async () => {
    const actor = await requireAdmin();
    await cohortRepository.cancelWait(input.entityId.parse(id), actor.id);
  });
}
export const cancelWait = createAction(_cancelWait);
