import type { MetadataRoute } from "next";
import { aboutPath, banadoPath, englishPath, siteUrl } from "../lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", aboutPath, englishPath, banadoPath].map(path => ({ url: siteUrl + path }));
}
