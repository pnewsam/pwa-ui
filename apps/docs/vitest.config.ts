import { defineConfig } from "vitest/config";
import path from "node:path";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
  },
  resolve: {
    alias: [
      {
        find: "@/components/ui/action-sheet",
        replacement: path.resolve(__dirname, "../../registry/components/action-sheet/action-sheet.tsx"),
      },
      {
        find: "@/components/ui/bottom-sheet",
        replacement: path.resolve(__dirname, "../../registry/components/bottom-sheet/bottom-sheet.tsx"),
      },
      {
        find: "@/components/ui/list",
        replacement: path.resolve(__dirname, "../../registry/components/list/list.tsx"),
      },
      {
        find: "@/hooks/use-display-mode",
        replacement: path.resolve(__dirname, "../../registry/hooks/use-display-mode.ts"),
      },
      {
        find: "@/hooks/use-visual-viewport",
        replacement: path.resolve(__dirname, "../../registry/hooks/use-visual-viewport.ts"),
      },
      { find: "@", replacement: path.resolve(__dirname, ".") },
    ],
  },
});
