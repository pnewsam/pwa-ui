import { MoneyApp } from "@/components/demo/money-app";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata("Money app demo", "A money app built with PWA UI, with a balance, recent payments, and sending money to a friend.", "/demo/money");

export default function MoneyDemoPage() {
  return <MoneyApp />;
}
