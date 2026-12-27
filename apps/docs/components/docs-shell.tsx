"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- Hosted vinext navigation requires native document requests. */

import * as React from "react";
import { usePathname } from "next/navigation";
import { Braces, Github, Menu, X } from "lucide-react";

import { componentDocs } from "@/lib/component-docs";
import { hookDocs } from "@/lib/hook-docs";

export function DocsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <div className="docs-root">
      <header className="docs-header">
        <a href="/" className="docs-brand">
          <span className="docs-brand-mark" aria-hidden="true">P</span>
          <span>PWA UI</span>
          <span className="docs-version">v0.1 beta</span>
          <span className="sr-only">home</span>
        </a>
        <div className="docs-header-center">
          <span className="docs-section-label">Documentation</span>
        </div>
        <div className="docs-header-actions">
          <a href="https://github.com/pnewsam/pwa-ui" aria-label="View PWA UI source on GitHub"><Github size={18} /></a>
          <a href="/resources/registry" aria-label="View registry documentation"><Braces size={18} /></a>
          <button className="docs-menu-button" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </header>

      <div className="docs-frame">
        <aside className={`docs-sidebar ${menuOpen ? "is-open" : ""}`} aria-label="Documentation navigation">
          <nav>
            <div className="docs-nav-group">
              <p>Getting started</p>
              <a className={pathname === "/introduction" ? "is-active" : ""} href="/introduction" onClick={() => setMenuOpen(false)}>Introduction</a>
            </div>
            <div className="docs-nav-group">
              <p>Guides</p>
              <a className={pathname === "/guides/app-layout" ? "is-active" : ""} href="/guides/app-layout" onClick={() => setMenuOpen(false)}>App layout</a>
              <a className={pathname === "/guides/styles" ? "is-active" : ""} href="/guides/styles" onClick={() => setMenuOpen(false)}>Styles</a>
            </div>
            <div className="docs-nav-group">
              <p>Components</p>
              {componentDocs.map((component) => {
                const href = `/components/${component.slug}`;
                return <a key={component.slug} className={pathname === href ? "is-active" : ""} href={href} onClick={() => setMenuOpen(false)}>{component.name}</a>;
              })}
            </div>
            <div className="docs-nav-group">
              <p>Hooks</p>
              {hookDocs.map((hook) => {
                const href = `/hooks/${hook.slug}`;
                return <a key={hook.slug} className={pathname === href ? "is-active" : ""} href={href} onClick={() => setMenuOpen(false)}>{hook.name}</a>;
              })}
            </div>
            <div className="docs-nav-group">
              <p>Resources</p>
              <a className={pathname === "/resources/browser-support" ? "is-active" : ""} href="/resources/browser-support" onClick={() => setMenuOpen(false)}>Browser support</a>
              <a className={pathname === "/resources/platform-limitations" ? "is-active" : ""} href="/resources/platform-limitations" onClick={() => setMenuOpen(false)}>Platform limitations</a>
              <a className={pathname === "/resources/accessibility" ? "is-active" : ""} href="/resources/accessibility" onClick={() => setMenuOpen(false)}>Accessibility</a>
              <a className={pathname === "/resources/device-qa" ? "is-active" : ""} href="/resources/device-qa" onClick={() => setMenuOpen(false)}>Device QA</a>
              <a className={pathname === "/resources/registry" ? "is-active" : ""} href="/resources/registry" onClick={() => setMenuOpen(false)}>Registry source</a>
              <a className={pathname === "/resources/release-status" ? "is-active" : ""} href="/resources/release-status" onClick={() => setMenuOpen(false)}>Release status</a>
              <a href="https://github.com/pnewsam/pwa-ui">GitHub source</a>
              <a href="https://github.com/pnewsam/pwa-ui/issues">Report an issue</a>
            </div>
          </nav>
        </aside>
        {menuOpen ? <button className="docs-menu-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} /> : null}
        <main className="docs-main">{children}</main>
      </div>
    </div>
  );
}
