/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import WorksPage from "@/services/admin/page/works";
import { adminRoutes } from "@/lib/admin-routes";
import { sampleStore } from "../fixtures";
import { adminPageDecorators, adminPageParameters } from "./preview";

const meta = {
  id: "admin-works",
  title: "어드민/학생 작업",
  component: WorksPage,
  decorators: adminPageDecorators,
  parameters: { ...adminPageParameters(adminRoutes.works) },
  tags: ["!autodocs"],
} satisfies Meta<typeof WorksPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: "견본 학교",
  parameters: { apiMock: { data: sampleStore } },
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
