"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import { ArrowLeft, Check, ChevronRight, Copy, X } from "lucide-react";

import { CodeBlock } from "@/components/code-block";
import { ComponentSource } from "@/components/component-source";
import { componentDocs } from "@/lib/component-docs";
import { hookDocs } from "@/lib/hook-docs";
import { getDoc, isInDemo, type Doc } from "./inspect";

const ExamplePanel = dynamic(() => import("@/components/example-panel").then((module) => module.ExamplePanel));
const HookExamplePanel = dynamic(() => import("@/components/hook-example-panel").then((module) => module.HookExamplePanel));

export const guides = [
  { slug: "introduction", title: "Introduction", Article: dynamic(() => import("./guides/introduction")) },
  { slug: "app-layout", title: "App layout", Article: dynamic(() => import("./guides/app-layout")) },
  { slug: "styles", title: "Styles", Article: dynamic(() => import("./guides/styles")) },
  { slug: "browser-support", title: "Browser support", Article: dynamic(() => import("./guides/browser-support")) },
  { slug: "platform-limitations", title: "Platform limitations", Article: dynamic(() => import("./guides/platform-limitations")) },
  { slug: "accessibility", title: "Accessibility", Article: dynamic(() => import("./guides/accessibility")) },
  { slug: "device-qa", title: "Device QA", Article: dynamic(() => import("./guides/device-qa")) },
  { slug: "registry", title: "Registry source", Article: dynamic(() => import("./guides/registry")) },
  { slug: "release-status", title: "Release status", Article: dynamic(() => import("./guides/release-status")) },
] as const;

export type PanelView = { kind: "list" } | { kind: "install" } | { kind: "doc"; slug: string } | { kind: "guide"; slug: string };

function GuideLinks() {
  return (
    <section>
      <h3>Guides and resources</h3>
      <ul className="pd-links">
        {guides.map(({ slug, title }) => <li key={slug}><a href={`#${slug}`}>{title}</a></li>)}
      </ul>
    </section>
  );
}

function withCode(text: string) {
  return text.split(/`([^`]+)`/).map((part, index) => index % 2 === 1 ? <code key={index}>{part}</code> : part);
}

function DocRows({ docs, onOpen }: { docs: readonly Doc[]; onOpen: (slug: string) => void }) {
  return (
    <ul className="pd-rows">
      {docs.map((doc) => (
        <li key={doc.slug}>
          <button type="button" onClick={() => onOpen(doc.slug)}>
            <span><strong>{doc.name}</strong><small>{doc.summary}</small></span>
            <ChevronRight aria-hidden="true" size={16} />
          </button>
        </li>
      ))}
    </ul>
  );
}

function ListView({ onOpen }: { onOpen: (slug: string) => void }) {
  return (
    <>
      <section>
        <h3>In the phone</h3>
        <DocRows docs={componentDocs.filter(({ slug }) => isInDemo(slug))} onOpen={onOpen} />
      </section>
      <section>
        <h3>Behind the scenes</h3>
        <DocRows docs={componentDocs.filter(({ slug }) => !isInDemo(slug))} onOpen={onOpen} />
      </section>
      <section>
        <h3>Hooks</h3>
        <DocRows docs={hookDocs} onOpen={onOpen} />
      </section>
      <GuideLinks />
    </>
  );
}

function InstallView() {
  return (
    <>
      <p className="pd-lead">Components are copied into your project through the shadcn registry, so you own the source.</p>
      <h3>1. Add the registry to <code>components.json</code></h3>
      <CodeBlock code={'{\n  "registries": {\n    "@pwa-ui": "https://pwaui.com/r/{name}.json"\n  }\n}'} language="json" />
      <h3>2. Add the components you need</h3>
      <CodeBlock code="pnpm dlx shadcn@latest add @pwa-ui/pwa-provider @pwa-ui/app-shell @pwa-ui/tab-bar" language="bash" />
      <h3>3. Import the base styles once</h3>
      <CodeBlock code={'import "@/styles/pwa.css"'} language="tsx" />
      <p>Mount <code>PWAProvider</code> once near your application root.</p>
    </>
  );
}

function InstallCommand({ command }: { command: string }) {
  const [status, setStatus] = React.useState<"idle" | "copied" | "failed">("idle");

  React.useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 1600);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className="pd-command">
      <code>{command}</code>
      <button aria-label="Copy install command" className="pd-icon-button" onClick={copy} type="button">
        {status === "copied" ? <Check aria-hidden="true" size={17} /> : <Copy aria-hidden="true" size={17} />}
      </button>
      <span className="sr-only" role="status">{status === "copied" ? "Copied" : status === "failed" ? "Copying failed. Select the command instead." : ""}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return (
    <details className="pd-section" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{title}<ChevronRight aria-hidden="true" size={16} /></summary>
      {/* Mounted on demand, so the source is only fetched when someone asks for it. */}
      {open ? <div>{children}</div> : null}
    </details>
  );
}

function DocView({ doc }: { doc: Doc }) {
  const isHook = "returns" in doc;
  return (
    <>
      <p className="pd-lead">{doc.description}</p>
      <div id="installation"><InstallCommand command={doc.install} /></div>
      <h3>Usage</h3>
      <div id="usage"><CodeBlock code={doc.usage} language="tsx" /></div>
      <div id="preview">
        {isHook ? <HookExamplePanel slug={doc.slug} code={doc.usage} /> : <ExamplePanel slug={doc.slug} code={doc.usage} />}
      </div>
      {isHook ? (
        <>
          <h3>Returns</h3>
          <dl>{doc.returns.map(({ name, description }) => <div key={name}><dt><code>{name}</code></dt><dd>{description}</dd></div>)}</dl>
        </>
      ) : null}
      <div className="pd-sections">
        {!isHook ? (
          <Section title="Anatomy">
            <div className="docs-anatomy">{doc.anatomy.map((part) => <code key={part}>{part}</code>)}</div>
            <a className="pd-full-link" href="#app-layout">See how components fit together</a>
          </Section>
        ) : null}
        {"support" in doc ? (
          <Section title="Transition support">
            <dl>{doc.support.map((row) => <div key={row.platform}><dt>{row.platform} · {row.availability}</dt><dd>{row.notes}</dd></div>)}</dl>
          </Section>
        ) : null}
        <Section title="Good to know"><ul className="pd-notes">{doc.notes.map((note) => <li key={note}>{withCode(note)}</li>)}</ul></Section>
        {"platformCaveats" in doc ? <Section title="Platform limitations"><ul className="pd-notes">{doc.platformCaveats.map((caveat) => <li key={caveat}>{withCode(caveat)}</li>)}</ul></Section> : null}
        {"accessibility" in doc ? <Section title="Accessibility"><p>{withCode(doc.accessibility)}</p></Section> : null}
        <Section title="Source">
          <p>Copy each file to the path shown, including any supporting files.</p>
          <ComponentSource slug={doc.slug} />
        </Section>
      </div>
    </>
  );
}

export function DocsPanel({ view, onNavigate, onClose }: {
  view: PanelView;
  onNavigate: (view: PanelView) => void;
  onClose: () => void;
}) {
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const doc = view.kind === "doc" ? getDoc(view.slug) : undefined;
  const guide = view.kind === "guide" ? guides.find(({ slug }) => slug === view.slug) : undefined;
  const viewKey = "slug" in view ? view.slug : view.kind;

  React.useEffect(() => {
    bodyRef.current?.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, [viewKey]);

  return (
    <aside aria-labelledby="pd-panel-title" className="pd-panel">
      <header>
        {"slug" in view ? <button aria-label="All components" className="pd-icon-button" onClick={() => onNavigate({ kind: "list" })} type="button"><ArrowLeft aria-hidden="true" size={18} /></button> : null}
        <h2 id="pd-panel-title" ref={headingRef} tabIndex={-1}>{guide?.title ?? doc?.name ?? (view.kind === "install" ? "Install" : "Components")}</h2>
        <button aria-label="Close panel" className="pd-icon-button" onClick={onClose} type="button"><X aria-hidden="true" size={18} /></button>
      </header>
      <div className="pd-panel-body" ref={bodyRef}>
        {view.kind === "list" ? <ListView onOpen={(slug) => onNavigate({ kind: "doc", slug })} /> : null}
        {view.kind === "install" ? <InstallView /> : null}
        {guide?.slug === "introduction" ? <GuideLinks /> : null}
        {guide ? <guide.Article /> : null}
        {guide && guide.slug !== "introduction" ? <GuideLinks /> : null}
        {doc ? <DocView doc={doc} key={doc.slug} /> : null}
      </div>
    </aside>
  );
}
