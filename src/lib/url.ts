import { site } from "../content.ts";

// Absolute URL for metadata, sitemap and the share (Open Graph) image. Link previews only work when
// this is the real public address: set site.domain once the domain is bought. Until then SITE_URL
// (e.g. http://<server-ip>) stands in on the server; on Vercel previews its production URL is used.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = site.domain
  ? `https://${site.domain}`
  : (process.env.SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000"));
