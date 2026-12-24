import type { Query } from "@comwit/state";
import type { SemesterView, WaitInput, WaitView } from "@/lib/course";
export type * from "@/lib/course";
export type DomainState = {
  /** 수강 중인 기수의 시간표 */
  list: Query<SemesterView[]>;
  waits: Query<WaitView[]>;
  isSaving: boolean;
  error: string | null;
};
export type DomainActions = {
  /** 성공하면 true */
  join(
    input: Omit<WaitInput, "consent"> & { consent: boolean },
  ): Promise<boolean>;
  leave(waitId: string): Promise<void>;
  clearError(): void;
};
