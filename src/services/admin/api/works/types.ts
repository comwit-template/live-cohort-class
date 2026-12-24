import type * as Types from "@/lib/course";
export type * from "@/lib/course";
export interface AdminWorksAPI {
  findAll(): Promise<Types.WorkView[]>;
  save(request: Types.WorkInput): Promise<string>;
  remove(id: string): Promise<void>;
}
