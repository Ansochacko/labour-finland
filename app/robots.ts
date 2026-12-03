import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

const AI_SEARCH_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Applebot",
  "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  const allowSite = { allow: "/", disallow: ["/tests/"] };
  return {
    rules: [
      { userAgent: "*", ...allowSite },
      ...AI_SEARCH_CRAWLERS.map((userAgent) => ({ userAgent, ...allowSite })),
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
