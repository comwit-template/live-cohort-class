"use client";
import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@comwit/ui/icons";
import { Button } from "@/lib/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/lib/components/ui/dialog";
import type { WorkView } from "@/lib/course";
import { ChoiceRow } from "@/services/app/_components/choice-row";
import { Photo } from "@/services/app/_components/photo";

export function WorkWall({ works }: { works: WorkView[] }) {
  const [course, setCourse] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const names = [...new Set(works.flatMap((work) => work.courseTitle ?? []))];
  const shown = course
    ? works.filter((work) => work.courseTitle === course)
    : works;
  const work = open === null ? null : shown[open];
  const step = (direction: number) =>
    setOpen((index) =>
      index === null ? null : (index + direction + shown.length) % shown.length,
    );
  return (
    <>
      <ChoiceRow label="과정" selected={course} className="mt-6">
        {[null, ...names].map((name) => (
          <Button
            key={name ?? "all"}
            variant="plain"
            size="none"
            aria-pressed={course === name}
            onClick={() => setCourse(name)}
          >
            {name ?? "전체"}
          </Button>
        ))}
      </ChoiceRow>
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-4 md:gap-x-7 md:gap-y-14">
        {shown.map((item, index) => (
          <li key={item.id}>
            <Button
              variant="plain"
              size="none"
              className="block w-full text-left whitespace-normal"
              aria-label={`${item.title} 크게 보기`}
              onClick={() => setOpen(index)}
            >
              <Photo
                image={item.image}
                ratio="2 / 3"
                eager={index < 4}
                className="shadow-[0_14px_22px_-14px_rgb(0_0_0/0.45)]"
              />
              <span className="mt-4 block text-[17px] font-bold tracking-[-0.03em]">
                {item.title}
              </span>
              <span className="mt-0.5 block text-label font-normal text-soft-foreground">
                {[item.caption, item.courseTitle].filter(Boolean).join(", ")}
              </span>
            </Button>
          </li>
        ))}
      </ul>
      <Dialog
        open={!!work}
        onOpenChange={(next) => (next ? null : setOpen(null))}
      >
        <DialogContent className="w-[88vw] max-w-none bg-wall p-3 md:w-auto md:p-5">
          {work ? (
            <>
              <img
                src={work.image.url}
                width={work.image.width}
                height={work.image.height}
                alt={work.title}
                className="mx-auto h-auto w-full md:h-[74dvh] md:w-auto"
              />
              <div className="flex items-center justify-between gap-4">
                <DialogTitle className="text-[17px] font-bold tracking-[-0.03em]">
                  {work.title}
                  <span className="block text-label font-normal">
                    {work.courseTitle}
                  </span>
                </DialogTitle>
                <div className="flex">
                  <Button
                    variant="plain"
                    size="none"
                    className="grid size-11 place-items-center"
                    aria-label="앞 작업"
                    onClick={() => step(-1)}
                  >
                    <ChevronLeftIcon />
                  </Button>
                  <Button
                    variant="plain"
                    size="none"
                    className="grid size-11 place-items-center"
                    aria-label="다음 작업"
                    onClick={() => step(1)}
                  >
                    <ChevronRightIcon />
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
