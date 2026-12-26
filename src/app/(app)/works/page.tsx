import type { Metadata } from "next";
import Works from "@/services/app/page/works";

export const metadata: Metadata = { title: "과정별 작품" };

export default function Page() {
  return <Works />;
}
