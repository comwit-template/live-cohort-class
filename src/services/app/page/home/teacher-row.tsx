"use client";
import Link from "next/link";
import { useCatalog } from "@/services/app/state/catalog";
import { Photo } from "@/services/app/_components/photo";

export function TeacherRow() {
  const teachers = useCatalog((state) => state.instructors.suspend()).data;
  if (!teachers.length) return null;
  return (
    <section className="pt-28 md:pt-40">
      <h2 className="sem-h2 sem-wrap">과정별 강사</h2>
      <ul className="sem-rail mt-10 md:mt-14">
        {teachers.slice(0, 6).map((teacher) => (
          <li
            key={teacher.id}
            className="w-[min(38vw,18svh)] shrink-0 md:w-auto md:min-w-72 md:flex-1"
          >
            <Link href={`/teachers#${teacher.id}`} className="block">
              <Photo image={teacher.image} ratio="4 / 5" focus="50% 20%" />
              <p className="mt-4 text-[22px] font-bold tracking-[-0.03em]">
                {teacher.name}
              </p>
              <p className="mt-1 text-body text-soft-foreground">
                {teacher.title}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
