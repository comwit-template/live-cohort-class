import { resolveActions } from "@/lib/utils";
export * from "./types";
import { findAll } from "./actions/find-all";
import { waits } from "./actions/waits";
import { join } from "./actions/join";
import { leave } from "./actions/leave";
export const semester = resolveActions({ findAll, waits, join, leave });
