/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Suspense } from "react";
import { expect, within } from "storybook/test";
import { cohortView, type SemesterView } from "@/lib/course";
import { sampleCohorts } from "@/lib/sample-course";
import MyCourses, {
  MyCourseList,
  MyCourseListSkeleton,
} from "@/services/app/page/my-courses";
import { sampleStore } from "../fixtures";

// 진행 중인 견본 기수를 듣는 사람의 화면. 이번 주가 맨 앞에 와야 한다.
// 견본의 날짜에 기대지 않게, 첫 라이브에서 보름이 지난 때로 계산한다.
const [rules] = sampleCohorts();
const cohort = cohortView(
  rules,
  { taken: 0, waiting: 0 },
  rules.startsAt.getTime() + 15 * 24 * 60 * 60_000,
);
const course = sampleStore.courses.find((item) => item.id === cohort.courseId)!;
const semester: SemesterView = {
  enrollmentId: "story-enrollment",
  course: {
    id: course.id,
    title: course.title,
    thumbnail: course.thumbnail,
    instructorName: course.instructorName,
  },
  cohort,
  liveUrl: "https://meet.example.test/semester",
  weeks: course.sections.map((section, index) => ({
    number: index + 1,
    title: section.title,
    assignment: section.assignment,
    supplies: section.supplies,
    startsAt: cohort.dates[index],
    lessonId: section.lessons[0]?.id ?? null,
    completed: index + 1 < cohort.currentWeek,
  })),
};

const meta = {
  id: "course-semester",
  title: "강의/내 학기",
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true, navigation: { pathname: "/account/courses" } },
  },
  render: () => (
    <div className="sem">
      <MyCourses>
        <Suspense fallback={<MyCourseListSkeleton />}>
          <MyCourseList />
        </Suspense>
      </MyCourses>
    </div>
  ),
  tags: ["!autodocs"],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Running: Story = {
  name: "이번 주",
  parameters: { apiMock: { data: { ...sampleStore, semesters: [semester] } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [first] = await canvas.findAllByRole("heading", { level: 2 });
    await expect(first).toHaveTextContent(semester.weeks[cohort.currentWeek - 1].title);
    await expect(canvas.getByRole("link", { name: "라이브 들어가기" })).toHaveAttribute(
      "href",
      semester.liveUrl,
    );
  },
};
export const Empty: Story = {
  name: "신청 전",
  parameters: { apiMock: { mode: "empty" } },
};
