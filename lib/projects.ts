export const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "";
export const slugify = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "").slice(0, 63).replace(/-+$/, "");
export const address = (s: string) => rootDomain ? `${s}.${rootDomain} (not live)` : `${s} (root domain not set)`;
