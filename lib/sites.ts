export const sitesUrl = (process.env.NEXT_PUBLIC_SITES_URL || "").replace(/\/$/, "");
export const siteUrl = (slug: string) => process.env.NEXT_PUBLIC_DOMAIN_ACTIVE === "true" ? `https://${slug}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN}/` : `${sitesUrl}/${slug}/`;
