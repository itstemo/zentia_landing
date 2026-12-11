/** URL of a file in /public, under the site's base path. */
export const asset = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, "")}${path}`;
