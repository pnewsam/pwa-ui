/* eslint-disable @next/next/no-html-link-for-pages -- Hosted vinext navigation requires native document requests. */

import { CodeBlock } from "@/components/code-block";
import { createPageMetadata } from "@/lib/site-metadata";

export const metadata = createPageMetadata(
  "App layout",
  "Compose PWAProvider, AppShell, StackNavigator, NavigationBar, TabBar, and SafeArea into a predictable full-screen application frame.",
  "/guides/app-layout",
);

const composition = `PWAProvider
└── Application root containment
    └── AppShell
        ├── AppShell.Header
        │   └── NavigationBar
        ├── AppShell.Main
        │   └── StackNavigator or routed screen content
        └── AppShell.Footer
            └── TabBar`;

const install = `pnpm dlx shadcn@latest add \\
  @pwa-ui/pwa-provider \\
  @pwa-ui/app-shell \\
  @pwa-ui/stack-navigator \\
  @pwa-ui/navigation-bar \\
  @pwa-ui/tab-bar \\
  @pwa-ui/safe-area`;

const viewport = `import type { Viewport } from "next"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}`;

const nextRoot = `import { PWAProvider } from "@/components/ui/pwa-provider"
import "@/styles/pwa.css"

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-pwa-app-root>
      <body>
        <PWAProvider>
          <div data-pwa-app-mount>{children}</div>
        </PWAProvider>
      </body>
    </html>
  )
}`;

const viteRoot = `<!-- index.html -->
<html lang="en" data-pwa-app-root>
  <body>
    <div id="root" data-pwa-app-mount></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;

const shellExample = `import Link from "next/link"
import { Home, Search, User } from "lucide-react"

import { AppShell } from "@/components/ui/app-shell"
import { NavigationBar } from "@/components/ui/navigation-bar"
import { TabBar } from "@/components/ui/tab-bar"

export function ApplicationLayout({ children }) {
  return (
    <AppShell>
      <AppShell.Header>
        <NavigationBar>
          <NavigationBar.Title>Field Notes</NavigationBar.Title>
        </NavigationBar>
      </AppShell.Header>

      <AppShell.Main>{children}</AppShell.Main>

      <AppShell.Footer keyboardBehavior="hide">
        <TabBar>
          <TabBar.Item render={<Link href="/" />} icon={<Home />} label="Home" active />
          <TabBar.Item render={<Link href="/search" />} icon={<Search />} label="Search" />
          <TabBar.Item render={<Link href="/profile" />} icon={<User />} label="Profile" />
        </TabBar>
      </AppShell.Footer>
    </AppShell>
  )
}`;

const overlayExample = `<AppShell>
  <AppShell.Header>
    <NavigationBar variant="plain">...</NavigationBar>
  </AppShell.Header>
  <AppShell.Main>{children}</AppShell.Main>
  <AppShell.Footer keyboardBehavior="hide">
    <TabBar variant="floating">...</TabBar>
  </AppShell.Footer>
</AppShell>`;

const stateDrivenStack = `"use client"

import * as React from "react"
import { StackNavigator } from "@/components/ui/stack-navigator"

export function Projects() {
  const [selectedProject, setSelectedProject] = React.useState<string | null>(null)
  const entries = [
    { key: "projects", content: <ProjectList onSelect={setSelectedProject} /> },
    ...(selectedProject ? [{ key: selectedProject, content: <Project id={selectedProject} /> }] : []),
  ]

  return <StackNavigator entries={entries} onPop={() => setSelectedProject(null)} />
}`;

const nextRoutedStack = `"use client"

import { useRouter } from "next/navigation"
import { StackNavigator } from "@/components/ui/stack-navigator"

export function RoutedProjectStack({ list, detail, detailKey }) {
  const router = useRouter()
  const entries = [
    { key: "projects", content: list },
    ...(detail ? [{ key: detailKey, content: detail }] : []),
  ]

  return <StackNavigator entries={entries} onPop={() => router.back()} />
}`;

const responsibilities = [
  ["PWAProvider", "Viewport and keyboard measurements", "Document scrolling or visual chrome"],
  ["Application root", "Containing document scroll for full-screen apps", "Screen regions or navigation"],
  ["AppShell", "One visual-viewport frame and region placement", "Navigation appearance or routing"],
  ["AppShell.Main", "The application’s vertical scrolling", "Persistent header or footer chrome"],
  ["StackNavigator", "Mounted view state, focus, and push/pop presentation", "URLs, history, route matching, or data loading"],
  ["NavigationBar", "Top navigation content and actions", "Safe-area placement or viewport height"],
  ["TabBar", "Primary destinations and active state", "Footer placement or document scrolling"],
  ["SafeArea", "Insets explicitly requested by custom layouts", "Insets AppShell already applies"],
] as const;

export default function AppLayoutGuidePage() {
  return (
    <article className="docs-article">
      <div className="docs-breadcrumbs">Docs <span>/</span> Guides <span>/</span> App layout</div>
      <header className="docs-page-header component-header">
        <p className="docs-kicker">Guide</p>
        <h1>App layout</h1>
        <p>Build a full-screen application frame with persistent navigation, one predictable scroll region, and safe-area behavior that is applied exactly once.</p>
      </header>

      <section className="docs-section" id="mental-model">
        <h2>Mental model</h2>
        <p>Each layer owns one concern. The provider measures the viewport, the application root contains document scrolling, AppShell divides the viewport, and the navigation components render inside its placement regions.</p>
        <CodeBlock code={composition} language="text" label="Composition" />
      </section>

      <section className="docs-section" id="installation">
        <h2>Installation</h2>
        <p>Install the shared provider and the layout components together. The registry dependencies also install the PWA UI base stylesheet; import that stylesheet once as shown below.</p>
        <CodeBlock code={install} language="bash" label="Terminal" />
      </section>

      <section className="docs-section" id="responsibilities">
        <h2>Responsibilities</h2>
        <div className="docs-table-wrap" tabIndex={0} aria-label="App layout component responsibilities; scroll horizontally to see every column">
          <table className="docs-table">
            <thead><tr><th>Layer</th><th>Owns</th><th>Does not own</th></tr></thead>
            <tbody>{responsibilities.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="docs-section" id="root-containment">
        <h2>Contain the application root</h2>
        <p>A full-screen application should not let the browser document become a second scroll container. Import the PWA UI base stylesheet, add <code>data-pwa-app-root</code> to the document, and mark the element that directly contains your application.</p>
        <div className="docs-callout"><strong>Opt in only for application surfaces.</strong> Leave these attributes off documentation, marketing, and embedded pages that should use normal document scrolling.</div>
        <h3>Next.js</h3>
        <CodeBlock code={nextRoot} language="tsx" label="app/layout.tsx" />
        <h3>Vite or React</h3>
        <CodeBlock code={viteRoot} language="html" label="index.html" />
      </section>

      <section className="docs-section" id="viewport-metadata">
        <h2>Enable safe-area insets</h2>
        <p>Use <code>viewport-fit=cover</code> so installed and edge-to-edge browser surfaces expose their safe-area environment variables. In Next.js, export the viewport configuration from your root layout.</p>
        <CodeBlock code={viewport} language="tsx" label="app/layout.tsx" />
        <p>For a static HTML entry, add <code>viewport-fit=cover</code> to the viewport meta tag instead.</p>
      </section>

      <section className="docs-section" id="shell-composition">
        <h2>Compose the shell</h2>
        <p>Place visual navigation inside the shell regions. Keep routed screen content inside Main so navigation remains anchored while content changes and scrolls.</p>
        <CodeBlock code={shellExample} language="tsx" label="application-layout.tsx" />
      </section>

      <section className="docs-section" id="overlay-chrome">
        <h2>Overlay the navigation</h2>
        <p>Set <code>variant</code> on NavigationBar or TabBar to float it over the content. AppShell measures the chrome and pads the scroll view, so the first and last rows stay reachable when a banner appears or the keyboard hides the footer.</p>
        <CodeBlock code={overlayExample} language="tsx" label="application-layout.tsx" />
        <ul>
          <li><code>AppShell.Main</code>, StackNavigator views, and PullToRefresh are padded automatically. Add <code>data-pwa-scroll-view</code> to any other scroll container inside the shell.</li>
          <li>The inset replaces the scroll view&apos;s own vertical padding. Put additive spacing on a child element.</li>
          <li>Leave <code>AppShell.Header</code> and <code>AppShell.Footer</code> without a background while their chrome overlays.</li>
        </ul>
        <p>Compare the variants under Settings in the <a href="/demo">demo</a>.</p>
      </section>

      <section className="docs-section" id="safe-areas">
        <h2>Safe-area ownership</h2>
        <ul>
          <li><code>AppShell.Header</code> applies the top inset. Do not add another top SafeArea around NavigationBar.</li>
          <li><code>AppShell.Footer</code> applies the bottom inset. Do not add another bottom SafeArea around TabBar.</li>
          <li>Use <code>SafeArea</code> for standalone custom chrome or for explicit left and right protection in landscape layouts.</li>
          <li>Keep ordinary content spacing inside a child element when it must be additive to a safe-area inset.</li>
        </ul>
      </section>

      <section className="docs-section" id="routing">
        <h2>Routing and persistence</h2>
        <p>Mount PWAProvider and the application shell in a persistent router layout, then render the route outlet inside <code>AppShell.Main</code>. Pass the active route to TabBar and screen-specific titles or actions to NavigationBar without remounting the frame.</p>
      </section>

      <section className="docs-section" id="stacked-navigation">
        <h2>Stacked navigation</h2>
        <p>Use StackNavigator for drill-in flows where a detail screen should cover a list and reveal it unchanged on back. The array is the complete source of truth: appending pushes, removing the last entry pops, and <code>onPop</code> only asks the consumer to make that change.</p>
        <CodeBlock code={stateDrivenStack} language="tsx" label="State-driven stack" />
        <h3>With Next.js App Router</h3>
        <p>Keep route ownership in Next.js. A client wrapper can receive the list and optional detail slot as React nodes, map the rendered route state to entries, and call <code>router.back()</code> from <code>onPop</code>. Links or <code>router.push()</code> still perform navigation; StackNavigator only presents the result.</p>
        <CodeBlock code={nextRoutedStack} language="tsx" label="Client route adapter" />
        <p>Parallel-route slots preserve their active subpage during soft navigation, but a hard reload needs a matching <code>default.tsx</code> fallback. Intercepted routes are useful when the routed detail should overlay its originating context; they are not required for a normal state-driven stack. In either pattern, pass the router-rendered nodes into StackNavigator rather than adding pathname or history logic to the registry component.</p>
        <h3>Edge-swipe back policy</h3>
        <p><code>backGesture=&quot;auto&quot;</code> is the default and the recommended starting point. It enables the leading-edge gesture only when the app is running in <code>standalone</code> or <code>fullscreen</code> display mode. In an ordinary Safari tab, the browser already owns that edge for history navigation, so the component stays out of the way.</p>
        <ul>
          <li>Use <code>on</code> only for a kiosk, embedded surface, or other environment where you have verified the edge is unclaimed.</li>
          <li>Use <code>off</code> for surfaces with a horizontal edge interaction, an RTL right-edge requirement, or any unresolved OS gesture conflict.</li>
          <li>Android system Back remains router territory. Update the route or controlled entries from the platform event; do not synthesize a pointer swipe.</li>
        </ul>
        <p>The gesture begins inside a 24-pixel edge zone after the left safe-area inset, waits for horizontal intent, and leaves vertical-first movement alone. A distance past half the stack width or a deliberate velocity flick commits the same controlled <code>onPop</code> request as the back button. Use <code>onBackGestureStateChange</code> or <code>data-back-gesture-state</code> when custom chrome should react during tracking.</p>
      </section>

      <section className="docs-section" id="common-mistakes">
        <h2>Common mistakes</h2>
        <ul>
          <li>Allowing both the document and <code>AppShell.Main</code> to scroll.</li>
          <li>Placing NavigationBar or TabBar beside AppShell instead of inside its Header or Footer.</li>
          <li>Applying the same safe-area edge in both AppShell and SafeArea.</li>
          <li>Mounting a separate AppShell for every route when the navigation chrome should persist.</li>
          <li>Letting StackNavigator and the router both maintain separate navigation histories.</li>
          <li>Using <code>100vh</code> wrappers outside the shell that can exceed the usable mobile visual viewport.</li>
        </ul>
      </section>

      <nav className="docs-pagination" aria-label="Documentation pagination">
        <a href="/"><small>Previous</small><strong>← Introduction</strong></a>
        <a href="/components/pwa-provider"><small>Next</small><strong>PWAProvider →</strong></a>
      </nav>
    </article>
  );
}
