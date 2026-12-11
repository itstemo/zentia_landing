import { getImage } from "astro:assets";
import type { Img } from "@/components/ui/VisualSlot";

// Every render is emitted as WebP at these widths; the browser picks by `sizes` in VisualSlot.
const WIDTHS = [640, 1024, 1600, 2400];

export async function responsive(src: ImageMetadata): Promise<Img> {
  const r = await getImage({ src, widths: WIDTHS, format: "webp", quality: 78 });
  return { src: r.src, srcSet: r.srcSet.attribute };
}
