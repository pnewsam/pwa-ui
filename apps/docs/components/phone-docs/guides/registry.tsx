import { ArrowUpRight, Braces, PackageOpen } from "lucide-react";

import { CodeBlock } from "@/components/code-block";

export default function RegistryResourcePage() {
  return (
    <article className="docs-article">
      <header className="docs-page-header">
        <p>The published registry is generated from this project and served from pwaui.com. Inspect the index or install individual primitives into your own codebase.</p>
      </header>

      <section className="docs-section">
        <h2>Published files</h2>
        <p>These endpoints are part of the live site, so they stay aligned with the component examples documented here.</p>
        <div className="docs-resource-links">
          <a href="/r/registry.json">
            <Braces size={18} />
            <span><strong>Registry index</strong><small>Browse all published registry items.</small></span>
            <ArrowUpRight size={15} />
          </a>
          <a href="/r/pwa-base.json">
            <PackageOpen size={18} />
            <span><strong>Base configuration</strong><small>Shared tokens, viewport variables, and dependencies.</small></span>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      <section className="docs-section">
        <h2>Configure the namespace</h2>
        <p>Add the registry to <code>components.json</code>. This keeps install commands short and makes the source explicit.</p>
        <CodeBlock code={'{\n  "registries": {\n    "@pwa-ui": "https://pwaui.com/r/{name}.json"\n  }\n}'} language="json" />
        <CodeBlock code="pnpm dlx shadcn@latest add @pwa-ui/pwa-provider @pwa-ui/app-shell" language="bash" />
        <p>Direct URLs remain supported when you do not want to configure a namespace.</p>
        <CodeBlock code="pnpm dlx shadcn@latest add https://pwaui.com/r/app-shell.json" language="bash" />
      </section>

      <section className="docs-section">
        <h2>Install from GitHub</h2>
        <p>The public repository is also a source registry. Install from the default branch for evaluation, or use a release tag when you need reproducible source.</p>
        <CodeBlock code="pnpm dlx shadcn@latest add pnewsam/pwa-ui/app-shell" language="bash" />
        <CodeBlock code="pnpm dlx shadcn@latest add pnewsam/pwa-ui/app-shell#v0.1.0-beta.1" language="bash" />
        <div className="docs-resource-links">
          <a href="https://github.com/pnewsam/pwa-ui">
            <PackageOpen size={18} />
            <span><strong>Repository source</strong><small>Review components, report issues, and contribute.</small></span>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      <section className="docs-section">
        <h2>Import the base styles</h2>
        <p>Components that use PWA layout tokens install the shared stylesheet as a registry dependency. Import it once from your application&apos;s global entry point.</p>
        <CodeBlock code={'import "@/styles/pwa.css"'} language="tsx" />
      </section>

      <section className="docs-section">
        <h2>Available items</h2>
        <p>Every component in the catalog is published independently, along with useNetworkStatus, useScrollRestoration, and the soft style. Other hooks install with the components that use them.</p>
      </section>
    </article>
  );
}
