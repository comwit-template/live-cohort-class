import type { Metadata } from "next";
import Works from "@/services/app/page/works";

export const metadata: Metadata = { title: "학생 작업" };

export default function Page() {
  return <Works />;
}
