import { model, query } from "@comwit/state";
import { adminCohorts as api } from "@/services/admin/api/cohorts";
import { adminCourses } from "@/services/admin/api/courses";
import type {
  AdminCohortView,
  CohortInput,
  CourseSummary,
  WaitView,
} from "@/lib/course";
import type { DomainState } from "./types";
export const freshDraft = (courseId = ""): CohortInput => ({
  courseId,
  name: "",
  startsAt: "",
  skipDates: [],
  enrollFrom: "",
  enrollUntil: "",
  capacity: 16,
  liveUrl: "",
  visible: true,
});
export const domain = model<DomainState>({
  list: query<AdminCohortView[]>({
    initialData: [],
    queryFn: () => api.findAll(),
  }),
  courses: query<CourseSummary[]>({
    initialData: [],
    queryFn: async () =>
      (
        await adminCourses.findAll(
          { search: "", status: "" },
          { page: 1, limit: 100 },
        )
      ).items.filter((course) => course.format === "cohort"),
  }),
  waits: query<WaitView[], string>({
    initialData: [],
    queryFn: (cohortId) => api.waits(cohortId),
  }),
  courseId: "",
  draft: freshDraft(),
  editorOpen: false,
  waitsFor: null,
  isSaving: false,
  error: null,
});
