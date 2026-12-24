/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import Home from "@/services/app/page/home";
import { SiteHeader } from "@/services/app/_components/site-header";
import { sampleStore } from "../fixtures";

const meta = {
  id: "course-home",
  title: "강의/홈",
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true, navigation: { pathname: "/" } },
  },
  render: () => (
    <div className="sem">
      <SiteHeader />
      <Home />
    </div>
  ),
  tags: ["!autodocs"],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = {
  name: "견본 플랫폼",
  parameters: { apiMock: { data: sampleStore } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 견본의 문구와 작업 수에 기대지 않는다: 있는 만큼만 넘겨 본다.
    const [wall] = sampleStore.banners;
    if (wall?.headline) await expect(await canvas.findByText(wall.headline)).toBeVisible();
    const [last] = sampleStore.works.slice(14);
    if (last) {
      await userEvent.click(await canvas.findByRole("button", { name: "다음 포스터 붙이기" }));
      await expect(await canvas.findByRole("heading", { level: 1 })).toHaveTextContent(last.title);
    }
    await expect(
      (await canvas.findAllByRole("link", { name: new RegExp(sampleStore.courses[0].title) }))[0],
    ).toBeVisible();
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
export const Loading: Story = {
  name: "불러오는 중",
  parameters: { apiMock: { mode: "loading" } },
};
