import type { Metadata } from "next";
import Teachers from "@/services/app/page/teachers";

export const metadata: Metadata = { title: "강사" };

export default function Page() {
  return <Teachers />;
}
