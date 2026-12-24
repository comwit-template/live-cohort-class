import { connection } from "next/server";
import { sampleCourse } from "@/lib/course-mode";
import { user } from "@/services/app/state/source";
import { AppLayoutClient } from "./client";

/**
 * Await basic user data below the parent App Router Suspense(fallback=null).
 * Read the installed authentication session through getMe.
 * Load separate member/business tables lazily through separate queries, without awaiting them here.
 */
export async function AppLayout({ children }: { children: React.ReactNode }) {
  // 견본 기수의 날짜는 오늘을 기준으로 센다. 빌드한 날짜로 굳지 않게 요청마다 그린다.
  if (sampleCourse) await connection();
  const initialUser = await user.getMe();
  return (
    <AppLayoutClient initialUser={initialUser}>{children}</AppLayoutClient>
  );
}
