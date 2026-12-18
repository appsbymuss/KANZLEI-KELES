import type { ImgHTMLAttributes } from "react";

type ImgProps = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src" | "width" | "height"
> & {
  /** Basename produced by scripts/optimize-images.mjs, without an extension. */
  name: string;
  width: number;
  height: number;
  sizes?: string;
};

const widths = [480, 960, 1600] as const;

function sources(name: string, format: "avif" | "webp") {
  return widths
    .map((width) => `/images/${name}-${width}.${format} ${width}w`)
    .join(", ");
}

export function Img({
  name,
  width,
  height,
  sizes = "100vw",
  alt,
  ...props
}: ImgProps) {
  return (
    <picture>
      <source type="image/avif" srcSet={sources(name, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={sources(name, "webp")} sizes={sizes} />
      <img
        src={`/images/${name}-1600.webp`}
        width={width}
        height={height}
        sizes={sizes}
        alt={alt ?? ""}
        loading={props.loading ?? "lazy"}
        decoding="async"
        {...props}
      />
    </picture>
  );
}
