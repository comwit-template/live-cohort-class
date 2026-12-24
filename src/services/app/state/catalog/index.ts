"use client";
export * from "./types";
export { ALL_COURSES } from "./list-args";
import { create } from "@comwit/state";
import { domain } from "./model";
import { manageActions } from "./actions/manage";
import type { DomainState, DomainActions } from "./types";
export const useCatalog = create<DomainState, DomainActions>(domain, {
  actions: [manageActions],
});
