/**
 * What a visual slot can show. Every slot on the page (hero, image breaks, the scroll tours) takes a `Media`,
 * so a richer kind drops in without touching the sections: add it to this union and a case in MediaView.
 * Planned next: a scroll-scrubbed frame sequence (3D building rotation, fly-in to the apartment) and an
 * interactive 3D tour embed.
 */

/** A render emitted at several widths (see src/lib/images.ts). */
export interface Img {
  src: string;
  srcSet: string;
}

export type Media =
  | { kind: "image"; img: Img; alt: string }
  /** Muted loop, e.g. the hero's slow push-in. The poster paints first and stays for reduced motion. */
  | { kind: "video"; src: string; poster: Img; alt: string };

export const image = (img: Img, alt: string): Media => ({ kind: "image", img, alt });
