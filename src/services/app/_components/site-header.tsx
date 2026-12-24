"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteInfo } from "@/lib/site-info";
import { sampleCourse } from "@/lib/course-mode";
import { siteText } from "@/lib/ui-text";
import { useUser } from "@/services/app/state/user";

const menu = [
  { href: "/courses", label: "과정" },
  { href: "/schedule", label: "시간표" },
  { href: "/works", label: "작업" },
  { href: "/teachers", label: "강사" },
];
const current = (path: string, href: string) =>
  path === href || path.startsWith(`${href}/`) ? ("page" as const) : undefined;

/** 위쪽 막대. 이름은 가운데에 아주 작게 둔다. 휴대폰에서는 이름만 남고 메뉴는 아래 탭으로 간다. */
export function SiteHeader() {
  const me = useUser((state) => state.me.data);
  const path = usePathname();
  return (
    <header className="sem-header">
      <nav aria-label="주요 메뉴">
        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current(path, item.href)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Link href="/" className="sem-wordmark">
        {siteInfo.name}
      </Link>
      <nav aria-label="내 메뉴">
        <Link href="/notices" aria-current={current(path, "/notices")}>
          공지
        </Link>
        <Link
          href="/account/courses"
          aria-current={current(path, "/account/courses")}
        >
          {siteText.pages["my-courses"]}
        </Link>
        {sampleCourse ? null : (
          <Link href={me ? "/account" : "/login"}>
            {me ? siteText.pages.account : siteText.pages.login}
          </Link>
        )}
      </nav>
    </header>
  );
}

/** 휴대폰 아래 탭. 신청 화면에서는 신청 단추가 그 자리를 쓴다. */
export function SiteTabs() {
  const path = usePathname();
  if (path.startsWith("/checkout")) return null;
  return (
    <nav aria-label="아래 메뉴" className="sem-tabs">
      <Link href="/" aria-current={path === "/" ? "page" : undefined}>
        홈
      </Link>
      {menu.slice(0, 3).map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={current(path, item.href)}
        >
          {item.label}
        </Link>
      ))}
      <Link
        href="/account/courses"
        aria-current={
          path.startsWith("/account") || path.startsWith("/learn")
            ? "page"
            : undefined
        }
      >
        {siteText.pages["my-courses"]}
      </Link>
    </nav>
  );
}
