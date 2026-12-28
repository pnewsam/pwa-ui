import type { MetadataRoute } from "next";

import { demoApps } from "@/lib/demo-apps";

const origin = "https://pwaui.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", ...demoApps.map(({ path }) => path)];

  return routes.map((route) => ({
    url: `${origin}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}
