"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentInstructor } from "@/server/course";
import { catalogRepository } from "@/server/repository";
async function _instructors(): Promise<Types.InstructorView[]> {
  return courseAction(async () =>
    (await catalogRepository.findPublicInstructors()).map(presentInstructor),
  );
}
export const instructors = createAction(_instructors);
