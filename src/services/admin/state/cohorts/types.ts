import type { Query } from "@comwit/state";
import type {
  AdminCohortView,
  CohortInput,
  CourseSummary,
  WaitView,
} from "@/lib/course";
export type * from "@/lib/course";
export type DomainState = {
  list: Query<AdminCohortView[]>;
  /** 기수제 과정만 고를 수 있다. */
  courses: Query<CourseSummary[]>;
  waits: Query<WaitView[], string>;
  courseId: string;
  draft: CohortInput;
  editorOpen: boolean;
  waitsFor: AdminCohortView | null;
  isSaving: boolean;
  error: string | null;
};
export type DomainActions = {
  refresh(): Promise<void>;
  setCourse(courseId: string): void;
  openNew(): void;
  edit(cohort: AdminCohortView): void;
  /** 같은 과정의 다음 기수를 앞 기수에서 이어 채운다. */
  copy(cohort: AdminCohortView): void;
  close(): void;
  setDraft(patch: Partial<CohortInput>): void;
  save(): Promise<void>;
  remove(id: string): Promise<void>;
  openWaits(cohort: AdminCohortView | null): void;
  offer(waitId: string): Promise<void>;
  cancelWait(waitId: string): Promise<void>;
};
