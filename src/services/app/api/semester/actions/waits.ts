"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentWait } from "@/server/course";
import { cohortRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _waits(): Promise<Types.WaitView[]> {
  return courseAction(async () => {
    const actor = await requireCustomer();
    return (await cohortRepository.findWaitsByUser(actor.id)).map(presentWait);
  });
}
export const waits = createAction(_waits);
