import { cohortCalendar, entityId, kstTime } from "@/lib/course";
import { sampleCourse } from "@/lib/course-mode";
import { sampleCohorts, sampleData } from "@/lib/sample-course";
import { siteInfo } from "@/lib/site-info";
import { config } from "@/server/config";
import { CourseError, cohortRepository } from "@/server/repository";

/** 견본에서 신청한 사람은 신청할 때의 첫 라이브를 `start` 로 보낸다. 실제 학교에서는 저장된 기수만 쓴다. */
function findSample(id: string, start: string | null) {
  const cohort = sampleCohorts().find((item) => item.id === id);
  const course = sampleData.courses.find(
    (item) => item.id === cohort?.courseId,
  );
  if (!cohort || !course) return null;
  const from = start ? kstTime(start) : cohort.startsAt;
  return {
    course,
    cohort: Number.isNaN(from.getTime())
      ? cohort
      : { ...cohort, startsAt: from },
    sections: course.sections,
  };
}
async function find(id: string, start: string | null) {
  if (sampleCourse) return findSample(id, start);
  if (!entityId.safeParse(id).success) return null;
  try {
    const { cohort, course, sections } =
      await cohortRepository.findPublicById(id);
    return {
      course,
      cohort: {
        ...cohort,
        skipDates: JSON.parse(cohort.skipDates) as string[],
      },
      sections,
    };
  } catch (error) {
    if (error instanceof CourseError && error.code === "NOT_FOUND") return null;
    throw error;
  }
}

/** 한 기수의 라이브 일정 파일(.ics). 접속 주소는 넣지 않고 내 학기로 이어 준다. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ cohortId: string }> },
) {
  const { cohortId } = await params;
  const url = new URL(request.url);
  const found = await find(cohortId, url.searchParams.get("start"));
  if (!found) return new Response("기수를 찾을 수 없습니다.", { status: 404 });
  const body = cohortCalendar({
    school: siteInfo.name,
    courseTitle: found.course.title,
    cohort: found.cohort,
    weeks: found.sections,
    url: new URL("/account/courses", config.SITE_URL ?? url.origin).toString(),
  });
  const name = encodeURIComponent(
    `${found.course.title} ${found.cohort.name}.ics`,
  );
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="semester.ics"; filename*=UTF-8''${name}`,
      "Cache-Control": "no-store",
    },
  });
}
