import type * as Types from "@/lib/course";
export type * from "@/lib/course";
export interface AdminCohortsAPI {
  findAll(): Promise<Types.AdminCohortView[]>;
  save(request: Types.CohortInput): Promise<string>;
  remove(id: string): Promise<void>;
  waits(cohortId: string): Promise<Types.WaitView[]>;
  /** 대기자에게 자리를 내준다. 정한 시간 동안 그 사람만 신청할 수 있다. */
  offer(request: Types.OfferInput): Promise<void>;
  cancelWait(id: string): Promise<void>;
}
