import type { AdminWorksAPI } from "@/services/admin/api/works";
import { mockApi } from "../runtime";
export const adminWorks = {
  findAll: mockApi<AdminWorksAPI["findAll"]>((db) =>
    [...db.works].sort((a, b) => a.position - b.position),
  ),
  save: mockApi<AdminWorksAPI["save"]>((db, input) => {
    const id = input.id ?? crypto.randomUUID();
    const work = {
      ...input,
      id,
      courseTitle: db.courses.find((item) => item.id === input.courseId)?.title ?? null,
    };
    const previous = db.works.find((item) => item.id === id);
    if (previous) Object.assign(previous, work);
    else db.works.push(work);
    return id;
  }),
  remove: mockApi<AdminWorksAPI["remove"]>((db, id) => {
    db.works = db.works.filter((item) => item.id !== id);
  }),
} satisfies AdminWorksAPI;
