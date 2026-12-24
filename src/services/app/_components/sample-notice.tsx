import Link from "next/link";

/** 견본 학교에서 로그인·가입 주소로 바로 들어왔을 때 보여 준다. */
export function SampleNotice({ title }: { title: string }) {
  return (
    <main className="course-narrow">
      <h1 className="course-title">{title}</h1>
      <p className="mb-6 text-body text-soft-foreground">
        견본 학교라 로그인과 결제가 없어요. 신청한 과정은 이 브라우저에만
        남아요.
      </p>
      <Link href="/courses" className="sem-btn">
        과정 보기
      </Link>
    </main>
  );
}
