import { getImage } from "astro:assets";
import { image, type Img, type Media } from "@/lib/media";

// Every render is emitted as WebP at these widths; the browser picks by each slot's `sizes`.
const WIDTHS = [640, 1024, 1600, 2400];

export async function responsive(src: ImageMetadata, quality = 78): Promise<Img> {
  const r = await getImage({ src, widths: WIDTHS, format: "webp", quality });
  return { src: r.src, srcSet: r.srcSet.attribute };
}

/** A render as slot `Media`, with its alt text. */
export const responsiveImage = async (src: ImageMetadata, alt: string): Promise<Media> =>
  image(await responsive(src), alt);
