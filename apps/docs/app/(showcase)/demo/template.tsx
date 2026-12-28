import { ToastProvider } from "../../../../../registry/components/toast/toast";

export default function DemoTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider limit={2} viewportClassName="demo-toasts">
      {children}
    </ToastProvider>
  );
}
