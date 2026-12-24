/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import type { WaitView } from "@/lib/course";
import CohortsPage from "@/services/admin/page/cohorts";
import { adminRoutes } from "@/lib/admin-routes";
import { sampleStore } from "../fixtures";
import { adminPageDecorators, adminPageParameters } from "./preview";

const [target] = sampleStore.cohorts;
const waitingStore = {
  cohorts: sampleStore.cohorts.map((cohort) =>
    cohort === target
      ? { ...cohort, taken: cohort.capacity - 1, enrolled: cohort.capacity - 1, remaining: 1, waiting: 2 }
      : cohort,
  ),
  waits: [1, 2].map((order): WaitView => ({
    id: `wait-${order}`,
    cohortId: target.id,
    cohortName: target.name,
    courseId: target.courseId,
    courseTitle: target.courseTitle,
    userId: `student-${order}`,
    name: `대기자 ${order}`,
    email: `wait${order}@example.test`,
    phone: "010-0000-0000",
    status: "waiting",
    statusLabel: "대기 중",
    order,
    queuedLabel: "2026.12.24 10:00",
    offerExpiresLabel: null,
    startsAt: target.startsAt,
  })),
};

const meta = {
  id: "admin-cohorts",
  title: "어드민/기수",
  component: CohortsPage,
  decorators: adminPageDecorators,
  parameters: { ...adminPageParameters(adminRoutes.cohorts) },
  tags: ["!autodocs"],
} satisfies Meta<typeof CohortsPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "견본 학교",
  parameters: { apiMock: { data: sampleStore } },
};
/** 자리가 하나 빈 기수에 두 사람이 기다린다. 앞사람에게 자리를 주면 빈자리가 사라진다. */
export const Waiting: Story = {
  name: "대기자에게 자리 주기",
  parameters: { apiMock: { data: { ...sampleStore, ...waitingStore } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "대기 2" }));
    const dialog = within(await within(document.body).findByRole("dialog"));
    const [first] = await dialog.findAllByRole("button", { name: "자리 주기" });
    await userEvent.click(first);
    await expect(await dialog.findByText(/0자리가 비어 있습니다/)).toBeVisible();
    await expect(dialog.getByRole("button", { name: "자리 주기" })).toBeDisabled();
  },
};
export const Empty: Story = {
  name: "빈 화면",
  parameters: { apiMock: { mode: "empty" } },
};
export const Loading: Story = {
  name: "로딩",
  parameters: { apiMock: { mode: "loading" } },
};
export const Error: Story = {
  name: "오류",
  parameters: { apiMock: { mode: "error" } },
};
