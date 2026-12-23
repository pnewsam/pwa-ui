/* eslint-disable @next/next/no-html-link-for-pages -- Hosted vinext navigation requires native document requests. */

import { CodeBlock } from "@/components/code-block";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata(
  "Styles",
  "Restyle every PWA UI component at once with a style, and choose structure per component with variants.",
  "/guides/styles",
);

const customExample = `:root {
  --pwa-surface-radius: 1.25rem;
  --pwa-control-radius: 9999px;
  --pwa-sheet-inset: 0.5rem;
}`;

const tokens = [
  ["--pwa-text-size", "Row titles, actions, and prompt titles", "0.875rem", "1.0625rem"],
  ["--pwa-text-size-secondary", "Descriptions", "0.75–0.875rem", "0.9375rem"],
  ["--pwa-surface-radius", "Cards, groups, rows, and dialogs", "1rem", "1.5rem"],
  ["--pwa-control-radius", "Prompt buttons", "0.75rem", "9999px"],
  ["--pwa-surface-border-width", "Card and row outlines", "1px", "0px"],
  ["--pwa-surface-shadow", "Card depth", "Small", "Soft, wide"],
  ["--pwa-list-gap", "Space between rows", "0.5rem", "0px"],
  ["--pwa-list-item-height", "Minimum row height", "4.5rem", "3.25rem"],
  ["--pwa-sheet-inset", "Gap between a sheet and the screen", "0px", "0.5rem"],
  ["--pwa-sheet-radius", "Top corners of a sheet", "1.75rem", "2.25rem"],
  ["--pwa-backdrop-blur", "Blur behind sheets", "2px", "0px"],
  ["--pwa-action-align", "ActionSheet row alignment", "center", "flex-start"],
] as const;

export default function StylesGuidePage() {
  return (
    <article className="docs-article">
      <div className="docs-breadcrumbs">Docs <span>/</span> Guides <span>/</span> Styles</div>
      <header className="docs-page-header component-header">
        <p className="docs-kicker">Guide</p>
        <h1>Styles</h1>
        <p>A style sets the shape, type size, and depth of every component at once. Your shadcn theme still owns color.</p>
      </header>

      <section className="docs-section" id="which">
        <h2>Style, variant, or theme</h2>
        <ul>
          <li><strong>Style:</strong> looks the same across the whole app, such as corners, shadows, and type size.</li>
          <li><strong>Variant:</strong> changes one component&apos;s structure, such as a floating TabBar. Set it with a prop.</li>
          <li><strong>Theme:</strong> colors and dark mode. These come from your shadcn tokens.</li>
        </ul>
        <p>Compare styles and variants under Settings in the <a href="/demo">demo</a>.</p>
      </section>

      <section className="docs-section" id="soft">
        <h2>Use the soft style</h2>
        <p>Components use the classic look by default. Soft has larger type, rounder shapes, plain list rows, and inset sheets.</p>
        <CodeBlock code="pnpm dlx shadcn@latest add @pwa-ui/style-soft" language="bash" label="Terminal" />
        <CodeBlock code={'import "@/styles/pwa.css"\nimport "@/styles/pwa-soft.css"'} language="tsx" label="app/layout.tsx" />
        <CodeBlock code={'<html lang="en" data-pwa-style="soft">'} language="html" label="Document" />
        <p>Set the attribute on <code>html</code> so sheets rendered in a portal match. Remove it to return to classic; nothing needs reinstalling.</p>
      </section>

      <section className="docs-section" id="custom">
        <h2>Make your own</h2>
        <p>A style is a set of CSS variables. Override any of them in your own stylesheet.</p>
        <CodeBlock code={customExample} language="css" label="globals.css" />
        <div className="docs-table-wrap" tabIndex={0} aria-label="Main style variables; scroll horizontally to see every column">
          <table className="docs-table">
            <thead><tr><th>Variable</th><th>Affects</th><th>Classic</th><th>Soft</th></tr></thead>
            <tbody>{tokens.map(([name, ...cells]) => <tr key={name}><td><code>{name}</code></td>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p>The full list is in <code>styles/pwa-soft.css</code>.</p>
      </section>

      <nav className="docs-pagination" aria-label="Documentation pagination">
        <a href="/guides/app-layout"><small>Previous</small><strong>← App layout</strong></a>
        <a href="/components/pwa-provider"><small>Next</small><strong>PWAProvider →</strong></a>
      </nav>
    </article>
  );
}
