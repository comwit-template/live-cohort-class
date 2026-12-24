"use server";
import { createAction } from "@/lib/utils";
import * as input from "@/lib/course";
import { courseAction } from "@/server/course";
import { cohortRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _leave(waitId: string): Promise<void> {
  return courseAction(async () => {
    const actor = await requireCustomer();
    await cohortRepository.cancelWait(
      input.entityId.parse(waitId),
      actor.id,
      actor.id,
    );
  });
}
export const leave = createAction(_leave);
