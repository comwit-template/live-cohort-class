import type { Query } from "@comwit/state";
import type { CourseSummary, WorkInput, WorkView } from "@/lib/course";
import type { ImageAsset } from "@/lib/image";
export type * from "@/lib/course";
export type WorkDraft = Omit<WorkInput, "image"> & { image: ImageAsset | null };
export type DomainState = {
  list: Query<WorkView[]>;
  courses: Query<CourseSummary[]>;
  draft: WorkDraft;
  editorOpen: boolean;
  isSaving: boolean;
  error: string | null;
};
export type DomainActions = {
  refresh(): Promise<void>;
  openNew(): void;
  edit(work: WorkView): void;
  close(): void;
  setDraft(patch: Partial<WorkDraft>): void;
  save(): Promise<void>;
  remove(id: string): Promise<void>;
};
