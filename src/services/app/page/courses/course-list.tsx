"use client";

import { useCatalog } from "@/services/app/state/catalog";
import { courseText } from "@/lib/ui-text";
import { Button } from "@/lib/components/ui/button";
import { Pager } from "@/lib/components/ui/pager";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { ChoiceRow } from "@/services/app/_components/choice-row";
import { CourseCard } from "@/services/app/_components/course-card";

// 읽는 상태: useCatalog list(.suspend — 필터·페이지는 모델의 filter/page), categories(.suspend).
// 분야를 바꾸면 keepPreviousData 로 지금 목록을 그대로 두고 새 목록을 받는다.
export function CourseList() {
  const catalog = useCatalog((state) => ({
    list: state.list.suspend({
      filter: state.filter,
      pageable: { page: state.page, limit: 20 },
    }),
    filter: state.filter,
    categories: state.categories.suspend(),
    actions: state.actions,
  }));
  const list = catalog.list;
  return (
    <>
      <ChoiceRow label="분야" selected={catalog.filter.category} className="mt-6">
        {[
          { id: "", slug: "", name: courseText.all },
          ...catalog.categories.data,
        ].map((category) => (
          <Button
            key={category.id}
            variant="plain"
            size="none"
            aria-pressed={catalog.filter.category === category.slug}
            onClick={() =>
              catalog.actions.setFilter({ category: category.slug })
            }
          >
            {category.name}
          </Button>
        ))}
      </ChoiceRow>
      {list.isError ? (
        <p className="mt-10 text-body text-destructive">{list.error}</p>
      ) : list.data.items.length === 0 ? (
        <EmptyState
          className="mt-10"
          title="이 분야의 과정을 준비하고 있어요"
        />
      ) : (
        <ul
          aria-busy={list.isFetching}
          className="mt-10 grid gap-x-10 gap-y-20 md:grid-cols-2"
        >
          {list.data.items.map((course) => (
            <li key={course.id}>
              <CourseCard course={course} />
            </li>
          ))}
        </ul>
      )}
      <Pager
        page={list.data.page}
        totalPages={list.data.totalPages}
        onChange={(page) => catalog.actions.setPage(page)}
      />
    </>
  );
}
