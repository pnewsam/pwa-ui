import { ShowcaseContainment } from "@/components/showcase-containment";

export default function ShowcaseLayout({ children }: { children: React.ReactNode }) {
  return <ShowcaseContainment>{children}</ShowcaseContainment>;
}
