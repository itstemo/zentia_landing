/** URL of a file in /public. Next.js doesn't add basePath to these (image src, map style, worker). */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH}${path}`;
