export type DemoAppId = "chat" | "money" | "social";

export const demoApps: readonly { id: DemoAppId; label: string; path: string; description: string }[] = [
  { id: "chat", label: "AI chat", path: "/demo", description: "Conversations, streamed replies, and a message box that stays above the keyboard." },
  { id: "money", label: "Money", path: "/demo/money", description: "A balance, recent payments, and sending money to a friend." },
  { id: "social", label: "Social", path: "/demo/social", description: "A feed to scroll, posts to open, and comments to write." },
];

export function getDemoAppByPath(path: string) {
  return demoApps.find((app) => app.path === path);
}
