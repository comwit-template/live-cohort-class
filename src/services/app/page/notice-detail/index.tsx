"use client";

import Link from "next/link";
import { useContent } from "@/services/app/state/content";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { sectionMarkdown } from "@/lib/markdown-content";
import { cn } from "@/lib/utils/cn";
import { siteText, courseText } from "@/lib/ui-text";

export { NoticeDetailSkeleton } from "./skeleton";

// 빈 깡통. 파생 프로젝트에서 섹션 파일로 나눠 채운다(page.ai.md).
// 읽는 상태: useContent notice(.suspend(noticeId)). 공개 화면이라 같은 요청에서 SSR(SEO), 첫 응답 전에는
// 라우트의 NoticeDetailSkeleton, 캐시 없이 받은 오류(없는 공지)는 notices/[id]/error.tsx.
export default function NoticeDetail({ noticeId }: { noticeId: string }) {
  const content = useContent((state) => ({
    notice: state.notice.suspend(noticeId),
  }));
  const query = content.notice;
  const notice = query.data;
  return (
    <main className="sem-wrap pt-12 pb-32 md:pt-24">
      {query.isError ? (
        <p className="mt-8 text-body text-destructive">{query.error}</p>
      ) : !notice ? (
        <p className="mt-8 text-body text-muted-foreground">{courseText.empty}</p>
      ) : (
        <>
          <h1 className="sem-h2 max-w-3xl text-balance">{notice.title}</h1>
          <p className="mt-1 text-body-sm text-muted-foreground">
            {notice.publishedLabel || notice.createdLabel}
          </p>
          <MarkdownViewer
            value={notice.content}
            className={cn("mt-8 max-w-[38em] text-[17px] leading-[1.75]", sectionMarkdown)}
          />
        </>
      )}
      <p className="mt-8 text-body-sm">
        <Link href="/notices" className="sem-link">
          {siteText.pages["notices"]}
        </Link>
      </p>
    </main>
  );
}
