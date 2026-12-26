import type { ImageAsset } from "@/lib/image";
import { cn } from "@/lib/utils/cn";

/** 비율이 정해진 사진. 원본과 비율이 다르면 `focus` 로 남길 자리를 정한다. */
export function Photo({
  image,
  ratio,
  alt = "",
  focus,
  eager = false,
  className,
}: {
  image: ImageAsset | null;
  ratio: string;
  alt?: string;
  focus?: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden={image ? undefined : true}
      className={cn(
        "w-full overflow-hidden",
        image
          ? "bg-[#cfd2d4]"
          : "border border-foreground/20 bg-foreground/[0.025]",
        className,
      )}
      style={{ aspectRatio: ratio }}
    >
      {image ? (
        <img
          src={image.url}
          width={image.width}
          height={image.height}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="size-full object-cover"
          style={{ objectPosition: focus }}
        />
      ) : null}
    </div>
  );
}
