import { ArrowRight, Copy, Layers3, Smartphone } from "lucide-react";

export default function IntroductionPage() {
  return (
    <article className="docs-article">
      <header className="docs-page-header">
        <p>Build mobile web apps that feel installed. PWA UI gives you React components for safe areas, touch navigation, and on-screen keyboards. You own the source.</p>
      </header>

      <section className="docs-demo-callout" aria-labelledby="demo-callout-title">
        <div className="docs-demo-callout-icon"><Smartphone size={19} /></div>
        <div>
          <p>Interactive showcase</p>
          <h2 id="demo-callout-title">Try the components together.</h2>
          <span>Open the chat demo on its own to try the menus, message composer, and notifications.</span>
        </div>
        <a href="/demo">Try the demo <ArrowRight size={15} /></a>
      </section>

      <section className="docs-section" id="why">
        <h2>Why PWA UI?</h2>
        <p>Accessible primitives already solve dialogs, focus management, and keyboard interaction. PWA UI composes those foundations with safe areas, dynamic viewports, mobile navigation chrome, software keyboard behavior, and touch-first presentation.</p>
        <div className="docs-principles">
          <div><Smartphone size={18} /><strong>Mobile-first</strong><span>Designed from the phone interaction outward.</span></div>
          <div><Copy size={18} /><strong>Source-owned</strong><span>Installed through a shadcn registry and edited locally.</span></div>
          <div><Layers3 size={18} /><strong>Composable</strong><span>Works beside shadcn, Base UI, and your router.</span></div>
        </div>
      </section>

      <ul className="pd-links">
        <li><a href="#install">Install PWA UI</a></li>
        <li><a href="#components">Browse components and hooks</a></li>
      </ul>
    </article>
  );
}
