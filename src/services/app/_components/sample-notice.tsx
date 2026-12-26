import Link from "next/link";

/** 견본 학교에서 로그인·가입 주소로 바로 들어왔을 때 보여 준다. */
export function SampleNotice({ title }: { title: string }) {
  return (
    <main className="course-narrow">
      <h1 className="course-title">{title}</h1>
      <p className="mb-6 text-body text-soft-foreground">
        로그인 없이 수강 신청을 체험할 수 있습니다. 신청 내역은 이 브라우저에만 저장하며 실제 결제는 없습니다.
      </p>
      <Link href="/courses" className="sem-btn">
        과정 보기
      </Link>
    </main>
  );
}
