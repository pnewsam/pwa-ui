import { ChatApp } from "@/components/demo/chat-app";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata("AI chat demo", "An AI chat app built with PWA UI, with streamed replies and a message box that stays above the keyboard.", "/demo");

export default function ChatDemoPage() {
  return <ChatApp />;
}
