import { site } from "../content.ts";

export const siteUrl = site.domain
  ? `https://${site.domain}`
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000";
