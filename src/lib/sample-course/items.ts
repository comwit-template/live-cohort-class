/**
 * 견본 학교의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 * 소개와 주차 자료는 마크다운이다. 기수 날짜는 `cohorts.ts` 에 있다.
 */
export type SampleLesson = {
  title: string;
  minutes: number;
  /** 유튜브 주소나 영상 파일의 https 주소. 비우면 교실에 영상 자리만 나온다. */
  video?: string;
  /** 신청하지 않아도 볼 수 있는 레슨. 영상이 있어야 상세 화면에서 열린다. */
  preview?: boolean;
  content: string;
};
/** 한 주. 시간표의 한 줄이다. */
export type SampleWeek = {
  title: string;
  assignment: string;
  supplies: string;
  lessons: SampleLesson[];
};
export type SampleCourse = {
  id: string;
  title: string;
  category: string;
  teacher: string;
  level: "beginner" | "intermediate" | "advanced";
  price: number;
  /** 할인가. 0 이면 무료다. */
  sale?: number;
  summary: string;
  image: string;
  /** 상세에 크게 나오는 수업 장면 */
  scene: string;
  /** 라이브 한 번의 길이(분) */
  liveMinutes: number;
  refundPolicy: string;
  description: string;
  sections: SampleWeek[];
};

/** 견본 사진의 크기. 여기 없는 파일은 3:2 사진(1536×1024)으로 본다. */
export const pictureSizes: Record<string, [width: number, height: number]> = {
  "wall.webp": [2000, 1125],
  "wall-m.webp": [1080, 1440],
  "teacher-han.webp": [960, 1200],
  "teacher-seo.webp": [960, 1200],
  "teacher-yoon.webp": [960, 1200],
  ...Object.fromEntries(
    Array.from({ length: 16 }, (_, index): [string, [number, number]] => [
      `work-${String(index + 1).padStart(2, "0")}.webp`,
      [800, 1200],
    ]),
  ),
};

export const categories = [
  { id: "image", name: "이미지" },
  { id: "letter", name: "글자" },
  { id: "system", name: "시스템" },
];

export const teachers = [
  {
    id: "teacher-han",
    name: "한지오",
    title: "포스터, 아이덴티티",
    bio: "설명하기 전에 먼저 벽에 붙입니다. 멀리서 한 번, 가까이에서 한 번 보고 무엇이 먼저 읽히는지 이야기합니다.",
    image: "teacher-han.webp",
  },
  {
    id: "teacher-seo",
    name: "서민재",
    title: "타이포그래피",
    bio: "글자 사이를 조금씩 옮기며 같은 문장을 여러 번 짭니다. 왜 이만큼 띄웠는지 말할 수 있을 때까지 봅니다.",
    image: "teacher-seo.webp",
  },
  {
    id: "teacher-yoon",
    name: "윤해인",
    title: "편집 디자인",
    bio: "종이를 접어 작은 책부터 만듭니다. 넘기는 손의 속도에 맞춰 글과 사진의 자리를 정합니다.",
    image: "teacher-yoon.webp",
  },
];

/** 운영자가 채울 자리. 정한 기준이 없으면 견본에서도 숫자를 지어내지 않는다. */
const REFUND =
  "환불 기준은 학교가 정해 적는 자리예요. 문을 열기 전에 관리자의 과정 수정에서 채워 주세요.";
const week = (
  title: string,
  assignment: string,
  supplies: string,
  content: string,
): SampleWeek => ({
  title,
  assignment,
  supplies,
  lessons: [{ title: "다시 보기와 자료", minutes: 120, content }],
});

export const courses: SampleCourse[] = [
  {
    id: "poster",
    title: "포스터 스튜디오",
    category: "image",
    teacher: "teacher-han",
    level: "beginner",
    price: 680000,
    summary:
      "한 가지 생각을 한 장에 크게 말하는 연습. 여덟 번 만나 네 장을 만들고 한 장을 인쇄합니다.",
    image: "desk-1.webp",
    scene: "desk-6.webp",
    liveMinutes: 120,
    refundPolicy: REFUND,
    description:
      "## 이렇게 배워요\n\n매주 화면을 켜고 두 시간 동안 만납니다. 앞 한 시간은 그 주의 방법을 함께 해 보고, 뒤 한 시간은 각자 만들어 온 것을 벽에 붙이듯 나란히 놓고 봅니다.\n\n## 이런 분과 만나고 싶어요\n\n- 디자인 프로그램을 켤 줄은 아는데 무엇을 그릴지 막막한 분\n- 내 작업을 다른 사람 눈으로 보고 싶은 분\n\n## 여덟 주가 지나면\n\n직접 고른 문장 하나로 만든 A2 포스터 한 장이 남습니다.",
    sections: [
      week(
        "한 문장 고르기",
        "포스터로 만들 문장 세 개를 골라 각각 손바닥만 하게 그려 오기",
        "A4 종이 열 장, 굵은 펜",
        "고른 문장을 소리 내어 읽어 보고, 가장 먼저 떠오른 모양을 종이에 그립니다.",
      ),
      week(
        "크기만으로 말하기",
        "검은 도형 하나로 A3 한 장 채우기",
        "검은 색지, 가위, 풀",
        "도형 하나의 크기와 자리만 바꿔 열 가지 장면을 만듭니다.",
      ),
      week(
        "사진을 거칠게",
        "휴대폰으로 찍은 사진 한 장을 망점으로 바꾸기",
        "내가 찍은 사진 다섯 장",
        "사진에서 무엇을 남기고 무엇을 지울지 정합니다. 망점의 굵기로 거리를 조절합니다.",
      ),
      week(
        "찢고 붙이기",
        "종이를 찢어 만든 화면을 스캔해 오기",
        "신문이나 잡지, 풀, 스캔 앱",
        "컴퓨터를 켜지 않고 손으로만 화면을 만듭니다.",
      ),
      week(
        "색 한 가지",
        "지난 작업에 색 한 가지만 더하기",
        "지난 네 주의 작업",
        "색을 넣을 자리를 한 곳만 고릅니다. 넣기 전과 뒤를 나란히 봅니다.",
      ),
      week(
        "글자를 놓는 자리",
        "고른 문장을 화면에 앉혀 두 가지 시안 만들기",
        "시안 두 장의 인쇄본",
        "읽히는 순서를 정하고 글자의 크기를 세 단계로 나눕니다.",
      ),
      week(
        "벽에 붙여 보기",
        "실제 크기로 뽑아 벽에 붙이고 사진 찍어 오기",
        "A2 인쇄본 또는 A4 네 장",
        "세 걸음 떨어져서 보고, 한 걸음 앞에서 다시 봅니다.",
      ),
      week(
        "마지막 한 장",
        "인쇄용 파일 완성하기",
        "완성 파일",
        "인쇄소에 보낼 파일을 함께 점검하고 서로의 포스터를 봅니다.",
      ),
    ],
  },
  {
    id: "typography",
    title: "타이포그래피 기초",
    category: "letter",
    teacher: "teacher-seo",
    level: "beginner",
    price: 640000,
    summary:
      "글자를 고르고, 띄우고, 줄을 세웁니다. 같은 문장을 여덟 가지로 짜 보는 과정입니다.",
    image: "desk-4.webp",
    scene: "live-3.webp",
    liveMinutes: 120,
    refundPolicy: REFUND,
    description:
      "## 이렇게 배워요\n\n한 문장을 여덟 주 동안 계속 다시 짭니다. 매주 조건을 하나씩 바꾸고, 바뀐 만큼 무엇이 달라졌는지 말로 적습니다.\n\n## 이런 분과 만나고 싶어요\n\n- 글자를 놓을 때마다 감으로 정하는 게 불안한 분\n- 발표 자료나 상세페이지의 글이 늘 답답해 보이는 분\n\n## 여덟 주가 지나면\n\n내가 만든 조판 견본 여덟 장과 내 기준표 한 장이 남습니다.",
    sections: [
      week(
        "글자의 생김새",
        "좋아하는 서체 세 가지를 크게 뽑아 다른 점 적어 오기",
        "A4 인쇄본 세 장, 연필",
        "획의 굵기, 속공간, 끝 모양을 나란히 비교합니다.",
      ),
      week(
        "사이 띄우기",
        "짧은 단어 하나를 다섯 가지 간격으로 짜기",
        "작업 프로그램",
        "글자 사이, 낱말 사이를 따로 봅니다.",
      ),
      week(
        "줄의 길이",
        "같은 글을 세 가지 너비로 짜기",
        "읽고 싶은 글 한 쪽",
        "한 줄에 몇 글자가 들어가면 읽기 편한지 직접 셉니다.",
      ),
      week(
        "크기의 단계",
        "크기 세 가지만으로 안내문 한 장 만들기",
        "주변에서 찾은 안내문",
        "단계 사이의 차이를 얼마나 둘지 정합니다.",
      ),
      week(
        "한글과 숫자",
        "가격표나 시간표 하나를 다시 짜기",
        "다시 짤 표 하나",
        "한글과 숫자가 섞일 때 어긋나는 높이를 맞춥니다.",
      ),
      week(
        "격자",
        "격자를 그려 두 쪽짜리 글 앉히기",
        "방안지, 자",
        "기준선을 먼저 긋고 글을 올립니다.",
      ),
      week(
        "움직이는 화면에서",
        "같은 글을 휴대폰 화면에 맞게 다시 짜기",
        "휴대폰",
        "종이에서 화면으로 옮길 때 달라지는 것을 봅니다.",
      ),
      week(
        "기준표 만들기",
        "내가 쓸 크기와 간격을 한 장에 정리하기",
        "지난 일곱 장",
        "여덟 장을 이어 놓고 남길 기준을 고릅니다.",
      ),
    ],
  },
  {
    id: "editorial",
    title: "편집 디자인",
    category: "letter",
    teacher: "teacher-yoon",
    level: "intermediate",
    price: 640000,
    summary:
      "표지부터 판권까지 작은 책 한 권을 엮습니다. 토요일 오전에 만나 종이를 만지며 배웁니다.",
    image: "desk-5.webp",
    scene: "live-4.webp",
    liveMinutes: 150,
    refundPolicy: REFUND,
    description:
      "## 이렇게 배워요\n\n첫 주에 종이를 접어 빈 책을 만들고, 그 책을 여덟 주 동안 채웁니다. 매주 책상 위의 책을 카메라로 비추며 넘겨 봅니다.\n\n## 이런 분과 만나고 싶어요\n\n- 모아 둔 글이나 사진을 책으로 묶고 싶은 분\n- 화면 작업만 하다가 종이를 다뤄 보고 싶은 분\n\n## 여덟 주가 지나면\n\n32쪽짜리 작은 책 한 권의 인쇄 파일과 견본 책이 남습니다.",
    sections: [
      week(
        "빈 책 접기",
        "A4 여덟 장으로 32쪽 빈 책 만들기",
        "A4 종이 여덟 장, 실, 바늘",
        "종이를 접고 꿰매 손에 맞는 크기를 찾습니다.",
      ),
      week(
        "순서 짜기",
        "담을 글과 사진을 쪽마다 나눠 적기",
        "담을 글과 사진",
        "넘기는 순서대로 작은 그림을 그립니다.",
      ),
      week(
        "펼친 두 쪽",
        "펼친 면 네 개의 배치 만들기",
        "빈 책, 색연필",
        "한 쪽이 아니라 두 쪽을 한 화면으로 봅니다.",
      ),
      week(
        "본문 조판",
        "본문 여덟 쪽 짜기",
        "정리한 원고",
        "글줄과 여백의 비율을 정합니다.",
      ),
      week(
        "사진의 자리",
        "사진이 들어가는 여덟 쪽 완성하기",
        "보정한 사진",
        "크게 쓸 사진과 작게 쓸 사진을 나눕니다.",
      ),
      week(
        "표지",
        "표지 시안 세 가지",
        "종이 견본",
        "책장을 넘기기 전에 무엇을 보여 줄지 정합니다.",
      ),
      week(
        "교정",
        "인쇄해서 빨간 펜으로 고쳐 오기",
        "전체 인쇄본, 빨간 펜",
        "소리 내어 읽으며 고칩니다. 서로의 책도 바꿔 봅니다.",
      ),
      week(
        "인쇄 보내기",
        "인쇄 파일과 사양서 만들기",
        "완성 파일",
        "종이, 제본, 부수를 적고 파일을 점검합니다.",
      ),
    ],
  },
  {
    id: "identity",
    title: "브랜드 아이덴티티",
    category: "system",
    teacher: "teacher-han",
    level: "intermediate",
    price: 720000,
    summary:
      "로고 하나로 끝내지 않고 간판, 봉투, 화면까지 이어지는 규칙을 만듭니다.",
    image: "desk-3.webp",
    scene: "live-1.webp",
    liveMinutes: 120,
    refundPolicy: REFUND,
    description:
      "## 이렇게 배워요\n\n동네에 있을 법한 작은 가게 하나를 정하고, 그 가게의 모양을 여덟 주 동안 만듭니다. 매주 만든 것을 실제로 쓰일 자리에 놓아 봅니다.\n\n## 이런 분과 만나고 싶어요\n\n- 로고는 그렸는데 그다음이 막히는 분\n- 내 가게나 작업실의 모양을 직접 정하고 싶은 분\n\n## 여덟 주가 지나면\n\n로고, 색, 글자, 쓰는 방법을 담은 안내서 한 권이 남습니다.",
    sections: [
      week(
        "가게 하나 정하기",
        "가게의 하루를 글로 한 쪽 적어 오기",
        "공책",
        "무엇을 파는지보다 어떤 하루를 보내는지 먼저 적습니다.",
      ),
      week(
        "모양 백 개",
        "작은 기호 백 개 그리기",
        "A4 종이, 검은 펜",
        "잘 그리려 하지 않고 많이 그립니다. 그중 다섯 개를 고릅니다.",
      ),
      week(
        "하나로 줄이기",
        "고른 기호를 세 가지 굵기로 다듬기",
        "고른 기호 다섯 개",
        "손톱만 하게 줄여도 알아볼 수 있는지 봅니다.",
      ),
      week(
        "이름을 쓰는 글자",
        "가게 이름을 글자로만 짜기",
        "작업 프로그램",
        "기호와 글자를 나란히 놓고 무게를 맞춥니다.",
      ),
      week(
        "색과 종이",
        "색 세 가지와 종이 한 가지 고르기",
        "색 견본, 종이 견본",
        "화면의 색과 종이의 색을 비교합니다.",
      ),
      week(
        "쓰이는 자리",
        "간판, 봉투, 영수증에 올려 보기",
        "사진 세 장",
        "실제 크기로 뽑아 자리에 대 봅니다.",
      ),
      week(
        "화면으로",
        "예약 화면 한 장 만들기",
        "휴대폰",
        "움직이는 화면에서 규칙이 지켜지는지 봅니다.",
      ),
      week(
        "안내서",
        "여덟 쪽 안내서 완성하기",
        "지난 일곱 주의 작업",
        "다른 사람이 읽고 그대로 만들 수 있게 적습니다.",
      ),
    ],
  },
];

/** 과정을 묶어 파는 상품. 기수제 과정은 기수마다 정원이 있어 묶을 수 없다. */
export const bundles: {
  id: string;
  title: string;
  category: string;
  price: number;
  sale?: number;
  summary: string;
  image: string;
  description: string;
  courses: string[];
}[] = [];

/**
 * 첫 배너는 첫 화면의 벽이다. 벽 사진 위에 학생 작업이 붙고 제목은 벽 아래쪽에 작게 나온다.
 * 다음 배너부터는 홈 가운데에 큰 사진으로 이어진다.
 */
export const banners: {
  image: string;
  mobileImage?: string;
  color: string;
  title: string;
  text: string;
  link: string;
}[] = [
  {
    image: "wall.webp",
    mobileImage: "wall-m.webp",
    color: "#c3c7c9",
    title: "8주 동안 실시간으로 배우는 그래픽 디자인",
    text: "",
    link: "/courses",
  },
  {
    image: "live-2.webp",
    color: "#d9dadb",
    title: "같은 시각에 켜고, 같은 종이를 봅니다",
    text: "녹화한 영상을 틀어 주지 않습니다. 매주 만나서 만들고, 만든 것을 함께 봅니다.",
    link: "/schedule",
  },
];

/** 학생 작업. 첫 화면 벽에는 앞에서부터 붙고, 넘기면 뒤의 작업으로 한 장씩 바뀐다. */
export const works: { image: string; title: string; course: string }[] = [
  { image: "work-01.webp", title: "한 글자", course: "typography" },
  { image: "work-11.webp", title: "겹침", course: "identity" },
  { image: "work-02.webp", title: "손끝", course: "poster" },
  { image: "work-09.webp", title: "쌓기", course: "typography" },
  { image: "work-12.webp", title: "구김", course: "editorial" },
  { image: "work-08.webp", title: "걷는 사람", course: "poster" },
  { image: "work-14.webp", title: "곁눈", course: "poster" },
  { image: "work-03.webp", title: "휘는 선", course: "identity" },
  { image: "work-10.webp", title: "고사리", course: "editorial" },
  { image: "work-06.webp", title: "찢은 종이", course: "poster" },
  { image: "work-13.webp", title: "롤러", course: "typography" },
  { image: "work-16.webp", title: "창", course: "poster" },
  { image: "work-07.webp", title: "빠져나온 점", course: "identity" },
  { image: "work-15.webp", title: "접기", course: "editorial" },
  { image: "work-04.webp", title: "기둥", course: "poster" },
  { image: "work-05.webp", title: "빈 의자", course: "poster" },
];

export const notices = [
  {
    title: "첫 라이브 전에 확인해 주세요",
    pinned: true,
    content:
      "신청한 과정은 **내 학기**에 시간표로 열려요. 라이브 접속 주소, 이번 주 과제와 준비물이 거기에 모여요. 일정은 휴대폰 캘린더에 담아 둘 수 있어요.",
  },
  {
    title: "라이브에 못 들어온 주에는",
    pinned: false,
    content:
      "내 학기에서 그 주를 누르면 다시 보기와 자료가 나와요. 과제는 다음 라이브 전까지 올려 주세요.",
  },
];
