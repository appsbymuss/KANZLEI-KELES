import Image from "next/image";
import type { ImageProps } from "next/image";
import { cn } from "@/lib/cn";

type ImageFrameProps = Pick<ImageProps, "src" | "alt" | "width" | "height" | "sizes" | "priority"> & {
  className?: string;
  imageClassName?: string;
};

export function ImageFrame({
  className,
  imageClassName,
  sizes = "(max-width: 768px) 90vw, 50vw",
  alt = "",
  ...imageProps
}: ImageFrameProps) {
  return (
    <figure className={cn("relative isolate", className)}>
      <span aria-hidden="true" className="absolute -end-3 -top-3 z-0 h-full w-full border border-champagne-500/70" />
      <div className="relative z-10 h-full w-full overflow-hidden bg-navy-800">
        <Image
          {...imageProps}
          alt={alt}
          sizes={sizes}
          unoptimized
          className={cn("h-full w-full object-cover transition-transform duration-1000 ease-luxury hover:scale-image", imageClassName)}
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-br from-navy-900/35 via-transparent to-champagne-700/20 mix-blend-multiply" />
      </div>
    </figure>
  );
}
