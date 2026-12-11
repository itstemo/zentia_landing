// Brochure palette as RGB, for places CSS can't reach (deck.gl layers, <meta theme-color>).
// Keep in sync with the tokens in src/app/globals.css.
export type RGB = [number, number, number];

export const ESPRESSO: RGB = [66, 46, 34]; // --espresso #422e22
export const TEAL: RGB = [42, 169, 149]; // --teal #2aa995

export const css = ([r, g, b]: RGB) => `rgb(${r} ${g} ${b})`;
