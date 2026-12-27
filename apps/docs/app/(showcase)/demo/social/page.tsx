import { SocialApp } from "@/components/demo/social-app";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata("Social app demo", "A social feed built with PWA UI, with posts to open, like, and comment on.", "/demo/social");

export default function SocialDemoPage() {
  return <SocialApp />;
}
