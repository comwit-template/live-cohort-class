import { model, query } from "@comwit/state";
import { adminWorks as api } from "@/services/admin/api/works";
import { adminCourses } from "@/services/admin/api/courses";
import type { CourseSummary, WorkView } from "@/lib/course";
import type { DomainState, WorkDraft } from "./types";
export const freshDraft = (position = 0): WorkDraft => ({
  title: "",
  courseId: null,
  image: null,
  caption: "",
  position,
  visible: true,
});
export const domain = model<DomainState>({
  list: query<WorkView[]>({ initialData: [], queryFn: () => api.findAll() }),
  courses: query<CourseSummary[]>({
    initialData: [],
    queryFn: async () =>
      (
        await adminCourses.findAll(
          { search: "", status: "" },
          { page: 1, limit: 100 },
        )
      ).items,
  }),
  draft: freshDraft(),
  editorOpen: false,
  isSaving: false,
  error: null,
});
