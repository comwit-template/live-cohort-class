import type * as Types from "@/lib/course";
export type * from "@/lib/course";
export interface SemesterAPI {
  /** 수강 중인 기수의 시간표. 시작이 늦은 것부터 */
  findAll(): Promise<Types.SemesterView[]>;
  /** 내 대기 신청 */
  waits(): Promise<Types.WaitView[]>;
  join(request: Types.WaitInput): Promise<string>;
  leave(waitId: string): Promise<void>;
}
