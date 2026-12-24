"use client";

import Link from "next/link";
import { useContent } from "@/services/app/state/content";
import { courseText } from "@/lib/ui-text";
import { Pager } from "@/lib/components/ui/pager";
import { EmptyState } from "@/lib/components/ui/empty-state";

// 읽는 상태: useContent notices(.suspend({ page })). 공개 목록이라 SSR(SEO), 돌아오면 캐시로 바로, 페이지 변경은 keepPreviousData 로 지금 목록 유지.

export function NoticeList() {
  const content = useContent((state) => ({
    notices: state.notices.suspend({ page: state.page }),
    actions: state.actions,
  }));
  const list = content.notices;
  return (
    <>
      {list.isError ? (
        <p className="mt-8 text-body text-destructive">{list.error}</p>
      ) : list.data.items.length === 0 ? (
        <EmptyState className="mt-8" title={courseText.empty} />
      ) : (
        <ul
          aria-busy={list.isFetching}
          className="mt-10 border-b border-[color:var(--line-strong)]">
          {list.data.items.map((notice) => (
            <li key={notice.id} className="border-t border-[color:var(--line-strong)]">
              <Link href={`/notices/${notice.id}`} className="block py-6">
                <p className="text-[20px] font-bold tracking-[-0.03em] md:text-[24px]">
                  {notice.title}
                </p>
                <p className="mt-1 text-body-sm text-muted-foreground empty:hidden">
                  {notice.publishedLabel ?? notice.createdLabel}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pager
        page={list.data.page}
        totalPages={list.data.totalPages}
        onChange={(page) => content.actions.setPage(page)}
      />
    </>
  );
}
