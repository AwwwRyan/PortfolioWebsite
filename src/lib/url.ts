import { site } from "../content.ts";

// Absolute URL for metadata, sitemap and OG image. Set site.domain once the domain is bought;
// until then SITE_URL (e.g. http://<server-ip>) can stand in on the server.
export const siteUrl = site.domain ? `https://${site.domain}` : (process.env.SITE_URL ?? "http://localhost:3000");
