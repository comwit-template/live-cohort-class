import { model, query } from "@comwit/state";
import type { SemesterView, WaitView } from "@/lib/course";
import { semester as api } from "../source";
import type { DomainState } from "./types";
export const domain = model<DomainState>({
  list: query<SemesterView[]>({
    initialData: [],
    queryFn: () => api.findAll(),
  }),
  waits: query<WaitView[]>({ initialData: [], queryFn: () => api.waits() }),
  isSaving: false,
  error: null,
});
