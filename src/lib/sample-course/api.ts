import {
  LESSON_COMPLETE_RATIO,
  formatMoney,
  formatRating,
  refundPolicy,
  refundPolicyLines,
  type CourseView,
  type ItemType,
  type OrderView,
  type ProductView,
  type QuoteView,
} from "@/lib/course";
import type { Pageable, PageRequest } from "@/server/repository/types";
import type { CatalogAPI } from "@/services/app/api/catalog";
import type { CheckoutAPI } from "@/services/app/api/checkout";
import type { CommunityAPI } from "@/services/app/api/community";
import type { ContentAPI } from "@/services/app/api/content";
import type { EnrollmentsAPI } from "@/services/app/api/enrollments";
import type { OrdersAPI } from "@/services/app/api/orders";
import type { SemesterAPI } from "@/services/app/api/semester";
import type { PurchasesAPI } from "@/services/app/api/purchases";
import type { UserAPI } from "@/services/app/api/user";
import { courseSummary, publicSections, sampleData } from "./catalog";
import { sampleCohortViews } from "./cohorts";
import {
  dateLabel,
  enroll,
  findCourse,
  load,
  presentCertificates,
  presentEnrollment,
  presentSemesters,
  update,
  visitor,
} from "./visitor";

function paginate<T>(items: T[], { page, limit }: PageRequest): Pageable<T> {
  return {
    items: structuredClone(items.slice((page - 1) * limit, page * limit)),
    page,
    limit,
    total: items.length,
    totalPages: Math.ceil(items.length / limit),
  };
}
function pick<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Error("찾을 수 없어요.");
  return item;
}
const compact = (text: string) =>
  text.normalize("NFC").replaceAll(/\s/g, "").toLowerCase();

/** 이 브라우저에 남긴 수강평을 별점에 반영하고, 오늘 기준의 기수를 붙인다. */
function rated<T extends CourseView>(course: T): T {
  const reviews = load().reviews.filter((item) => item.courseId === course.id);
  const sum = reviews.reduce((total, review) => total + review.rating, 0);
  return {
    ...course,
    cohorts: sampleCohortViews(course.id),
    reviewCount: reviews.length,
    rating: reviews.length ? sum / reviews.length : null,
    ratingLabel: formatRating(sum, reviews.length),
  };
}
type Listed = Pick<
  CourseView | ProductView,
  "title" | "summary" | "categoryId" | "salePrice"
>;
function browse<T extends Listed>(
  items: T[],
  filter: { search: string; category: string; sort: string },
) {
  const search = compact(filter.search);
  const found = items.filter(
    (item) =>
      (!filter.category || item.categoryId === filter.category) &&
      compact(item.title + item.summary).includes(search),
  );
  if (filter.sort === "price_asc")
    found.sort((a, b) => a.salePrice - b.salePrice);
  if (filter.sort === "price_desc")
    found.sort((a, b) => b.salePrice - a.salePrice);
  return found;
}

export const sampleUser: UserAPI = { getMe: async () => visitor };

export const sampleCatalog: CatalogAPI = {
  categories: async () => structuredClone(sampleData.categories),
  instructors: async () =>
    structuredClone(
      sampleData.instructors.map((instructor) => ({
        ...instructor,
        courseCount: sampleData.courses.filter(
          (course) => course.instructorId === instructor.id,
        ).length,
      })),
    ),
  findAll: async (filter, pageable) =>
    paginate(
      browse(sampleData.courses, filter)
        .filter((course) => !filter.level || course.level === filter.level)
        .map((course) => courseSummary(rated(course))),
      pageable,
    ),
  async find(id) {
    const course = sampleData.courses.find((entry) => entry.id === id);
    if (!course) return null;
    const enrollment = presentEnrollment(id);
    return structuredClone({
      ...rated(course),
      sections: enrollment ? course.sections : publicSections(course.sections),
      enrollment: enrollment && {
        id: enrollment.id,
        progressPercent: enrollment.progressPercent,
        lastLessonId: enrollment.lastLessonId,
      },
    });
  },
  products: async (filter, pageable) =>
    paginate(
      browse(sampleData.products, filter).filter(
        (product) => !filter.kind || product.kind === filter.kind,
      ),
      pageable,
    ),
  async product(id) {
    const product = sampleData.products.find((entry) => entry.id === id);
    if (!product) return null;
    const purchase = load().purchases.find((item) => item.productId === id);
    return structuredClone({
      ...product,
      purchase: purchase ? { id: purchase.id, downloadCount: 0 } : null,
    });
  },
  reviews: async (courseId, pageable) =>
    paginate(
      load().reviews.filter((review) => review.courseId === courseId),
      pageable,
    ),
  questions: async (courseId, lessonId, pageable) =>
    paginate(
      load().questions.filter(
        (question) =>
          question.courseId === courseId &&
          (!lessonId || question.lessonId === lessonId),
      ),
      pageable,
    ),
  question: async (id) => pick(load().questions, id),
};

export const sampleContent: ContentAPI = {
  banners: async () => structuredClone(sampleData.banners),
  works: async () => structuredClone(sampleData.works),
  notices: async (pageable) => paginate(sampleData.notices, pageable),
  notice: async (id) => structuredClone(pick(sampleData.notices, id)),
};

export const sampleEnrollments: EnrollmentsAPI = {
  findAll: async (pageable) =>
    paginate(
      Object.keys(load().learning)
        .toReversed()
        .flatMap((id) => presentEnrollment(id) ?? []),
      pageable,
    ),
  async player(courseId) {
    const enrollment = presentEnrollment(courseId);
    if (!enrollment) throw new Error("먼저 수강 신청을 해주세요.");
    const { id, title, slug, sections } = findCourse(courseId);
    return structuredClone({
      enrollmentId: enrollment.id,
      course: { id, title, slug },
      sections,
      progress: load().learning[courseId].progress,
      progressPercent: enrollment.progressPercent,
      completedLessons: enrollment.completedLessons,
      lessonCount: enrollment.lessonCount,
      lastLessonId: enrollment.lastLessonId,
      certificateId: enrollment.certificateId,
    });
  },
  async saveProgress({ lessonId, positionSeconds, completed }) {
    const course = sampleData.courses.find((entry) =>
      entry.sections.some((section) =>
        section.lessons.some((lesson) => lesson.id === lessonId),
      ),
    );
    const { learning } = load();
    const entry = course && learning[course.id];
    if (!entry) throw new Error("먼저 수강 신청을 해주세요.");
    const lesson = pick(
      course.sections.flatMap((section) => section.lessons),
      lessonId,
    );
    const previous = entry.progress.find((item) => item.lessonId === lessonId);
    const done =
      previous?.completed ||
      completed ||
      positionSeconds >= lesson.durationSeconds * LESSON_COMPLETE_RATIO;
    const progress = [
      ...entry.progress.filter((item) => item !== previous),
      { lessonId, positionSeconds, completed: done },
    ];
    const finished =
      progress.filter((item) => item.completed).length === course.lessonCount;
    update({
      learning: {
        ...learning,
        [course.id]: {
          ...entry,
          progress,
          lastLessonId: lessonId,
          completedAt: entry.completedAt ?? (finished ? Date.now() : null),
        },
      },
    });
    const { progressPercent, completedLessons, certificateId } =
      presentEnrollment(course.id)!;
    return {
      positionSeconds,
      completed: done,
      progressPercent,
      completedLessons,
      certificateId,
    };
  },
  certificates: async () => presentCertificates(),
  certificate: async (id) => pick(presentCertificates(), id),
};

function quote(
  itemType: ItemType,
  itemId: string,
  cohortId: string | null,
): QuoteView {
  const item =
    itemType === "course"
      ? findCourse(itemId)
      : pick(sampleData.products, itemId);
  const cohort =
    itemType === "course"
      ? (sampleCohortViews(itemId).find((entry) => entry.id === cohortId) ??
        null)
      : null;
  return {
    itemType,
    itemId,
    itemTitle: item.title,
    cohort,
    blocked:
      itemType === "product" || cohort?.canEnroll
        ? null
        : cohort
          ? cohort.canWait
            ? "모집을 마감했습니다. 대기 신청이 가능합니다."
            : "현재 수강 신청을 받지 않는 기수입니다."
          : "신청할 기수를 선택해 주세요.",
    refundLines: item.isFree
      ? []
      : refundPolicyLines(refundPolicy(), itemType === "course" ? "주" : "차시"),
    refundPolicy: itemType === "course" ? findCourse(itemId).refundPolicy : "",
    requiresContact: false,
    listPrice: item.price,
    listPriceLabel: formatMoney(item.price),
    discount: item.price - item.salePrice,
    couponCode: null,
    couponDiscount: 0,
    couponDiscountLabel: "0원",
    couponError: null,
    total: item.salePrice,
    totalLabel: formatMoney(item.salePrice),
    isFree: item.isFree,
    alreadyEnrolled:
      itemType === "course"
        ? Boolean(load().learning[itemId])
        : load().purchases.some((purchase) => purchase.productId === itemId),
  };
}

/** 결제 없이 바로 연다. 실제 결제창으로 가는 길이 없도록 언제나 `free` 로 돌려준다. */
export const sampleCheckout: CheckoutAPI = {
  async quote({ itemType, itemId, cohortId, couponCode }) {
    return {
      ...quote(itemType, itemId, cohortId),
      couponError: couponCode ? "견본에서는 쿠폰을 쓸 수 없어요." : null,
    };
  },
  async prepare({ itemType, itemId, cohortId }) {
    const {
      itemTitle,
      listPrice,
      discount,
      total,
      alreadyEnrolled,
      cohort,
      blocked,
    } = quote(itemType, itemId, cohortId);
    if (alreadyEnrolled) throw new Error("이미 신청한 과정입니다.");
    if (blocked) throw new Error(blocked);
    const now = Date.now();
    const id = `sample-${now}`;
    const course = itemType === "course" ? findCourse(itemId) : null;
    const product =
      itemType === "product" ? pick(sampleData.products, itemId) : null;
    enroll(
      course ? [course.id] : product!.courses.map((entry) => entry.id),
      cohort && { id: cohort.id, name: cohort.name, startsAt: cohort.startsAt },
    );
    const order: OrderView = {
      id,
      number: id,
      displayNumber: `체험-${String(now).slice(-6)}`,
      customerId: visitor.id,
      customerEmail: visitor.email,
      itemType,
      itemTypeLabel: course ? "강의" : "상품",
      itemId,
      itemTitle: cohort ? `${itemTitle} ${cohort.name}` : itemTitle,
      courseId: course?.id ?? null,
      productId: product?.id ?? null,
      status: "confirmed",
      statusLabel: "신청 체험",
      paymentStatus: "sample",
      paymentLabel: "결제 없음",
      listPrice,
      discount,
      couponDiscount: 0,
      couponCode: null,
      total,
      totalLabel: formatMoney(total),
      createdLabel: dateLabel(now),
      expiresLabel: "",
      listPriceLabel: formatMoney(listPrice),
      discountLabel: discount ? formatMoney(discount) : "0원",
      couponDiscountLabel: "0원",
      payment: null,
      refunds: [],
      refundRequest: null,
      canRequestRefund: false,
      refundQuote: null,
      enrollmentId: course ? `enrollment-${course.id}` : null,
      purchaseId: product ? `purchase-${product.id}` : null,
      history: [],
    };
    const saved = load();
    update({
      orders: [order, ...saved.orders].slice(0, 20),
      purchases: product
        ? [
            {
              id: `purchase-${product.id}`,
              productId: product.id,
              productTitle: product.title,
              productSlug: product.slug,
              thumbnail: product.thumbnail,
              kind: product.kind,
              kindLabel: product.kindLabel,
              userId: visitor.id,
              userEmail: visitor.email,
              userName: visitor.name,
              orderId: id,
              source: "free",
              sourceLabel: "견본",
              status: "active",
              statusLabel: "구매 완료",
              downloadCount: 0,
              downloadLimit: null,
              downloadsLabel: "0회",
              files: [],
              courses: product.courses.map((entry) => ({
                id: entry.id,
                title: entry.title,
              })),
              purchasedLabel: dateLabel(now),
              lastDownloadedLabel: null,
            },
            ...saved.purchases,
          ]
        : saved.purchases,
    });
    return {
      id,
      orderId: id,
      orderName: itemTitle,
      amount: 0,
      free: true,
      itemType,
      itemId,
      continueUrl: course ? "/account/courses" : "/account/products",
      clientKey: "",
      customerKey: "",
      customerEmail: "",
      successUrl: "",
      failUrl: "",
      mode: "test",
    };
  },
  confirm: async () => {
    throw new Error("견본에는 결제가 없어요.");
  },
};

export const sampleOrders: OrdersAPI = {
  findAll: async (pageable) => paginate(load().orders, pageable),
  find: async (id) => pick(load().orders, id),
  cancel: async () => {
    throw new Error("신청 체험은 취소할 것이 없어요.");
  },
  requestRefund: async () => {
    throw new Error("신청 체험은 환불할 것이 없어요.");
  },
};
export const samplePurchases: PurchasesAPI = {
  findAll: async (pageable) => paginate(load().purchases, pageable),
  downloadLink: async () => {
    throw new Error("견본에는 내려받을 파일이 없어요.");
  },
};

export const sampleCommunity: CommunityAPI = {
  async writeReview({ courseId, rating, content }) {
    if (!presentEnrollment(courseId))
      throw new Error("수강 중인 강의에만 수강평을 남길 수 있어요.");
    const id = `review-${courseId}`;
    const others = load().reviews.filter((review) => review.id !== id);
    update({
      reviews: [
        {
          id,
          courseId,
          courseTitle: findCourse(courseId).title,
          userId: visitor.id,
          userName: visitor.name,
          rating,
          content,
          status: "visible",
          statusLabel: "공개",
          adminReply: null,
          adminRepliedLabel: null,
          createdLabel: dateLabel(),
        },
        ...others,
      ],
    });
    return id;
  },
  async askQuestion({ courseId, lessonId, title, content }) {
    const course = findCourse(courseId);
    const id = `question-${Date.now()}`;
    update({
      questions: [
        {
          id,
          courseId,
          courseTitle: course.title,
          lessonId,
          lessonTitle:
            course.sections
              .flatMap((section) => section.lessons)
              .find((lesson) => lesson.id === lessonId)?.title ?? null,
          userId: visitor.id,
          userName: visitor.name,
          title,
          content,
          status: "open",
          statusLabel: "답변 대기",
          pinned: false,
          commentCount: 0,
          createdLabel: dateLabel(),
          comments: [],
        },
        ...load().questions,
      ],
    });
    return id;
  },
  async comment({ questionId, content }) {
    const id = `comment-${Date.now()}`;
    update({
      questions: load().questions.map((question) =>
        question.id === questionId
          ? {
              ...question,
              commentCount: question.commentCount + 1,
              comments: [
                ...question.comments,
                {
                  id,
                  questionId,
                  authorType: "user",
                  authorName: visitor.name,
                  content,
                  isAnswer: false,
                  createdLabel: dateLabel(),
                },
              ],
            }
          : question,
      ),
    });
    return id;
  },
};

/** 내 학기와 대기 신청. 모두 이 브라우저에만 남는다. */
export const sampleSemester = {
  findAll: async () => presentSemesters(),
  // 각 기수의 대기 명단에는 이 브라우저에서 신청한 한 사람만 있다.
  waits: async () => load().waits.map((wait) => ({ ...wait, order: 1 })),
  async join({ cohortId }: { cohortId: string }) {
    const course = sampleData.courses.find((entry) =>
      sampleCohortViews(entry.id).some((cohort) => cohort.id === cohortId),
    );
    const cohort =
      course &&
      sampleCohortViews(course.id).find((entry) => entry.id === cohortId);
    if (!course || !cohort?.canWait)
      throw new Error("이 기수는 대기 신청을 받지 않아요.");
    const id = `wait-${cohortId}`;
    const saved = load().waits;
    if (!saved.some((wait) => wait.id === id))
      update({
        waits: [
          ...saved,
          {
            id,
            cohortId,
            cohortName: cohort.name,
            courseId: course.id,
            courseTitle: course.title,
            userId: visitor.id,
            name: "",
            email: "",
            phone: "",
            status: "waiting",
            statusLabel: "대기 중",
            order: null,
            queuedLabel: dateLabel(),
            offerExpiresLabel: null,
            startsAt: cohort.startsAt,
          },
        ],
      });
    return id;
  },
  async leave(waitId) {
    update({ waits: load().waits.filter((wait) => wait.id !== waitId) });
  },
} satisfies SemesterAPI;
