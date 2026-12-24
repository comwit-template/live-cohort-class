"use client";
import Link from "next/link";
import { useContent } from "@/services/app/state/content";

/** 두 번째 배너부터. 수업 장면을 크게 보여 준다. */
export function SceneSection() {
  const banners = useContent((state) => state.banners.suspend()).data.slice(1);
  return banners.map((banner) => (
    <section key={banner.id} className="pt-28 md:pt-40">
      <picture>
        {banner.mobileImage ? (
          <source media="(max-width: 767px)" srcSet={banner.mobileImage.url} />
        ) : null}
        <img
          src={banner.image.url}
          width={banner.image.width}
          height={banner.image.height}
          alt={banner.headline ? "" : banner.title}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full object-cover md:aspect-[2/1]"
          style={{ objectPosition: "50% 30%" }}
        />
      </picture>
      {banner.headline ? (
        <div className="sem-wrap grid gap-6 pt-8 md:grid-cols-2 md:gap-10 md:pt-12">
          <h2 className="sem-h2 text-balance">{banner.headline}</h2>
          <div>
            <p className="sem-prose">{banner.text}</p>
            {banner.linkUrl ? (
              <Link href={banner.linkUrl} className="sem-link mt-3">
                {banner.linkUrl === "/schedule" ? "시간표 보기" : "자세히 보기"}
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  ));
}
