"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import * as input from "@/lib/course";
import { courseAction } from "@/server/course";
import { cohortRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _join(request: Types.WaitInput): Promise<string> {
  return courseAction(async () => {
    const actor = await requireCustomer();
    return cohortRepository.joinWait(input.waitSchema.parse(request), actor.id);
  });
}
export const join = createAction(_join);
