import { resolveActions } from "@/lib/utils";
export * from "./types";
import { findAll } from "./actions/find-all";
import { save } from "./actions/save";
import { remove } from "./actions/remove";
import { waits } from "./actions/waits";
import { offer } from "./actions/offer";
import { cancelWait } from "./actions/cancel-wait";
export const adminCohorts = resolveActions({ findAll, save, remove, waits, offer, cancelWait });
