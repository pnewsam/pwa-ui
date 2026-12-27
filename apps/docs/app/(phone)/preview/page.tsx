import type { Metadata } from "next";

import { PhoneDocs } from "@/components/phone-docs/phone-docs";
import "./phone-docs.css";

export const metadata: Metadata = {
  title: "Phone preview",
  description: "Explore PWA UI by using it inside a phone.",
  robots: { index: false, follow: false },
};

export default function PreviewPage() {
  return <PhoneDocs />;
}
