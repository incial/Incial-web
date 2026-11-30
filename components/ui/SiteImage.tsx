import type { Ref } from "react";
import Image, { type ImageProps } from "next/image";
import { isOptimizableImage } from "@/lib/imageHosts";

type SiteImageProps = ImageProps & { ref?: Ref<HTMLImageElement> };

/**
 * `next/image` for the whole site. Pictures on this site and on the hosts in `lib/imageHosts.ts`
 * go through the image optimizer (resized for each screen, served as WebP); a picture the CMS links
 * from any other host is served as it is, so it still shows instead of being refused. Works in
 * Server and Client Components alike.
 */
export default function SiteImage({ src, alt, unoptimized, ...props }: SiteImageProps) {
  const optimizable = typeof src !== "string" || isOptimizableImage(src);
  return <Image src={src} alt={alt} unoptimized={unoptimized || !optimizable} {...props} />;
}
