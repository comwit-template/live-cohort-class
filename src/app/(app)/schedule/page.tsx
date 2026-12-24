import type { Metadata } from "next";
import Schedule from "@/services/app/page/schedule";

export const metadata: Metadata = { title: "시간표" };

export default function Page() {
  return <Schedule />;
}
