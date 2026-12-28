"use client";

import * as React from "react";
import { ArrowUp, BookOpen, Check, ChevronDown, Copy, Ellipsis, Menu as MenuIcon, RotateCcw, Scissors, Search, Square, SquarePen, Trash2 } from "lucide-react";
import Link from "next/link";

import { Menu } from "../../../../registry/components/menu/menu";
import { useToast } from "../../../../registry/components/toast/toast";
import { AppShell } from "../../../../registry/components/app-shell/app-shell";
import { BottomSheet } from "../../../../registry/components/bottom-sheet/bottom-sheet";
import { KeyboardAvoidingView } from "../../../../registry/components/keyboard-avoiding-view/keyboard-avoiding-view";
import { NavigationBar } from "../../../../registry/components/navigation-bar/navigation-bar";
import { SideMenu } from "../../../../registry/components/side-menu/side-menu";
import { useVisualViewport } from "@/hooks/use-visual-viewport";
import { demoApps } from "@/lib/demo-apps";
import { countWords, initialChats, replyTo, suggestions, takeWords, toPlainText, type Block, type Chat, type Message } from "./chat-data";
import { DemoFrame, OfflineNotice } from "./demo-frame";
import { demoAppIcons, iconButton } from "./ui";

type Assistant = Extract<Message, { role: "assistant" }>;
type Length = "short" | "full";

const lengths: { value: Length; label: string; description: string }[] = [
  { value: "full", label: "Detailed", description: "Explains its thinking" },
  { value: "short", label: "Brief", description: "Gets straight to the point" },
];

const wordDelay = 32;

function blocksOf(message: Assistant) {
  const blocks = message.short ? message.reply.short : message.reply.full;
  return message.stoppedAt === undefined ? blocks : takeWords(blocks, message.stoppedAt);
}

function Inline({ text }: { text: string }) {
  // A bold or code mark that has only half arrived is hidden until it is complete.
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong className="font-semibold" key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.875em]" key={index}>{part.slice(1, -1)}</code>;
    return part.replace(/\*\*|`/g, "");
  });
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, index) => {
    if (block.kind === "heading") return <h2 className="type-headline [&:not(:first-child)]:mt-5" key={index}>{block.text}</h2>;
    if (block.kind === "list") return <ul className="type-reading list-disc space-y-1.5 pl-5 marker:text-muted-foreground [&:not(:first-child)]:mt-3" key={index}>{block.items.map((item, itemIndex) => <li className="pl-1" key={itemIndex}><Inline text={item} /></li>)}</ul>;
    if (block.kind === "code") return <pre className="overflow-x-auto rounded-2xl bg-muted px-4 py-3.5 font-mono text-[0.875rem] leading-relaxed [&:not(:first-child)]:mt-4" key={index} tabIndex={0}><code>{block.text}</code></pre>;
    const followsHeading = blocks[index - 1]?.kind === "heading";
    return <p className={`type-reading ${followsHeading ? "mt-1" : "[&:not(:first-child)]:mt-4"}`} key={index}><Inline text={block.text} /></p>;
  });
}

function MessageActions({ message, onRetry, onShorten, onDelete }: { message: Assistant; onRetry: () => void; onShorten: () => void; onDelete: () => void }) {
  const toast = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(toPlainText(blocksOf(message)));
      toast.add({ type: "success", title: "Reply copied", timeout: 2000 });
    } catch {
      toast.add({ type: "error", title: "Couldn’t copy reply", description: "Select the text and copy it manually." });
    }
  }

  return (
    <div className="-ml-3 mt-1.5 flex">
      <button aria-label="Copy reply" className={iconButton} onClick={copy} type="button"><Copy aria-hidden="true" className="size-[1.125rem]" /></button>
      <button aria-label="Try again" className={iconButton} onClick={onRetry} type="button"><RotateCcw aria-hidden="true" className="size-[1.125rem]" /></button>
      <Menu>
        <Menu.Trigger aria-label="Reply actions" className={iconButton}><Ellipsis aria-hidden="true" className="size-5" /></Menu.Trigger>
        <Menu.Content label="Reply actions" side="top">
          <Menu.Item onSelect={copy}><Copy aria-hidden="true" />Copy</Menu.Item>
          {message.short ? null : <Menu.Item onSelect={onShorten}><Scissors aria-hidden="true" />Make it shorter</Menu.Item>}
          <Menu.Separator />
          <Menu.Item onSelect={onDelete} variant="destructive"><Trash2 aria-hidden="true" />Delete reply</Menu.Item>
        </Menu.Content>
      </Menu>
    </div>
  );
}

function LengthPicker({ value, onChange }: { value: Length; onChange: (value: Length) => void }) {
  const [open, setOpen] = React.useState(false);
  const current = lengths.find((length) => length.value === value) ?? lengths[0];

  return (
    <BottomSheet onOpenChange={setOpen} open={open}>
      <BottomSheet.Trigger aria-label={`Assistant ${current.label}, change answer length`} className="flex min-h-11 cursor-pointer items-center gap-1 rounded-full px-3 hover:bg-foreground/6">
        Assistant <span className="font-normal text-muted-foreground">{current.label}</span><ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
      </BottomSheet.Trigger>
      <BottomSheet.Content>
        <BottomSheet.Header>
          <BottomSheet.Title>Answer length</BottomSheet.Title>
          <BottomSheet.Description>Applies to the next reply.</BottomSheet.Description>
        </BottomSheet.Header>
        <fieldset className="-mx-2">
          <legend className="sr-only">Answer length</legend>
          {lengths.map((length) => (
            <label className="relative flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl px-3 hover:bg-muted has-focus-visible:ring-2 has-focus-visible:ring-ring" key={length.value}>
              <input checked={value === length.value} className="absolute inset-0 cursor-pointer appearance-none opacity-0" name="answer-length" onChange={() => onChange(length.value)} onClick={(event) => { if (event.detail) setOpen(false); }} type="radio" value={length.value} />
              <span className="flex-1"><span className="type-body block font-medium">{length.label}</span><span className="type-secondary block text-muted-foreground">{length.description}</span></span>
              {value === length.value ? <Check aria-hidden="true" className="size-5" /> : null}
            </label>
          ))}
        </fieldset>
      </BottomSheet.Content>
    </BottomSheet>
  );
}

function ChatMenu({ chats, currentId, onOpen, onNew }: { chats: Chat[]; currentId: string; onOpen: (id: string) => void; onNew: () => void }) {
  const [query, setQuery] = React.useState("");
  const saved = chats.filter((chat) => chat.messages.length);
  const matches = saved.filter((chat) => chat.title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <SideMenu.Content>
      <SideMenu.Header>
        <label className="flex min-h-11 items-center gap-2.5 rounded-full bg-muted px-4 text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
          <Search aria-hidden="true" className="size-[1.125rem] shrink-0" />
          <span className="sr-only">Search chats</span>
          <input className="type-body min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground" onChange={(event) => setQuery(event.target.value)} placeholder="Search" type="search" value={query} />
        </label>
      </SideMenu.Header>
      <SideMenu.Body>
        <SideMenu.Group><SideMenu.Item icon={<SquarePen />} onClick={onNew} title="New chat" /></SideMenu.Group>
        <SideMenu.Group label="Recent">
          {matches.map((chat) => <SideMenu.Item active={chat.id === currentId} key={chat.id} onClick={() => onOpen(chat.id)} title={chat.title} />)}
        </SideMenu.Group>
        {matches.length === 0 ? <p className="type-secondary px-3 text-muted-foreground" role="status">No matching chats</p> : null}
      </SideMenu.Body>
      <SideMenu.Footer>
        <SideMenu.Group label="More examples">
          {demoApps.filter(({ id }) => id !== "chat").map(({ id, label, path }) => {
            const Icon = demoAppIcons[id];
            return <SideMenu.Item icon={<Icon />} key={id} render={<Link href={path} />} title={label} />;
          })}
          <SideMenu.Item icon={<BookOpen />} render={<Link href="/" />} title="Documentation" />
        </SideMenu.Group>
      </SideMenu.Footer>
    </SideMenu.Content>
  );
}

// Safari can pan the visible area separately from resizing it. Keep the header,
// scroll view, and composer in that same area, including during keyboard dismissal.
function ChatViewport({ children }: { children: React.ReactNode }) {
  const viewport = useVisualViewport();
  const unzoomed = viewport.supported && Math.abs(viewport.scale - 1) < 0.01;
  const gap = unzoomed ? Math.max(0, window.innerHeight - viewport.height) : 0;
  const style = {
    top: Math.max(0, Math.min(viewport.offsetTop, gap)),
    ...(!unzoomed && { height: "100%" }),
    // The keyboard already covers the home indicator. Restore the inset as it closes.
    "--pwa-safe-bottom": gap > 0 ? `max(0px, env(safe-area-inset-bottom, 0px) - ${gap}px)` : undefined,
  } as React.CSSProperties;

  return (
    <DemoFrame app="chat">
      <KeyboardAvoidingView behavior="height" className="max-h-full w-full max-sm:fixed max-sm:inset-x-0" style={style}>
        {children}
      </KeyboardAvoidingView>
    </DemoFrame>
  );
}

export function ChatApp() {
  const [chats, setChats] = React.useState(initialChats);
  const [currentId, setCurrentId] = React.useState(initialChats[0].id);
  const [length, setLength] = React.useState<Length>("full");
  const [draft, setDraft] = React.useState("");
  /** The reply that is arriving, and how many of its words are here. */
  const [arriving, setArriving] = React.useState<{ id: string; words: number; total: number } | null>(null);
  const nextIdRef = React.useRef(0);
  const scrollRef = React.useRef<HTMLElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const followRef = React.useRef(false);
  const lastTopRef = React.useRef(0);
  const chat = chats.find(({ id }) => id === currentId) ?? chats[0];
  const arrivingId = arriving?.id;

  React.useEffect(() => {
    if (!arrivingId) return;
    const timer = setInterval(() => setArriving((current) => {
      if (!current || current.words >= current.total) return null;
      return { ...current, words: current.words + 1 };
    }), wordDelay);
    return () => clearInterval(timer);
  }, [arrivingId]);

  function followEnd(view: HTMLElement) {
    if (!followRef.current) return;
    view.scrollTop = view.scrollHeight;
    lastTopRef.current = view.scrollTop;
  }

  // Follow the reply down, unless the reader has scrolled away from the end.
  React.useLayoutEffect(() => {
    const view = scrollRef.current;
    if (view) followEnd(view);
  }, [arriving, chat.messages.length]);

  // The visible height also changes when the composer grows or the keyboard moves.
  React.useLayoutEffect(() => {
    const view = scrollRef.current;
    if (!view) return;
    const observer = new ResizeObserver(() => {
      if (view.scrollHeight <= view.clientHeight) followRef.current = true;
      followEnd(view);
    });
    observer.observe(view);
    return () => observer.disconnect();
  }, []);

  const newId = () => `message-${nextIdRef.current++}`;

  function updateMessages(change: (messages: Message[]) => Message[], title?: string) {
    setChats((current) => current.map((item) => item.id === chat.id ? { ...item, title: title ?? item.title, messages: change(item.messages) } : item));
  }

  function stream(message: Assistant) {
    followRef.current = true;
    const total = countWords(blocksOf(message));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setArriving(still ? null : { id: message.id, words: 0, total });
  }

  function send(question: string) {
    const text = question.trim();
    if (!text || arriving) return;
    const answer: Assistant = { id: newId(), role: "assistant", reply: replyTo(text), short: length === "short" };
    updateMessages((messages) => [...messages, { id: newId(), role: "user", text }, answer], chat.messages.length ? undefined : text);
    setDraft("");
    stream(answer);
  }

  function replace(message: Assistant, short: boolean) {
    const next: Assistant = { id: newId(), role: "assistant", reply: message.reply, short };
    updateMessages((messages) => messages.map((item) => item.id === message.id ? next : item));
    stream(next);
  }

  function stop() {
    if (!arriving) return;
    const { id, words } = arriving;
    updateMessages((messages) => words
      ? messages.map((message) => message.id === id && message.role === "assistant" ? { ...message, stoppedAt: words } : message)
      : messages.filter((message) => message.id !== id));
    setArriving(null);
  }

  function open(id: string) {
    setArriving(null);
    followRef.current = false;
    lastTopRef.current = 0;
    setCurrentId(id);
    scrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }

  function startChat() {
    const empty = chats.find(({ messages }) => messages.length === 0);
    const id = empty?.id ?? newId();
    if (!empty) setChats((current) => [{ id, title: "New chat", messages: [] }, ...current]);
    open(id);
    setDraft("");
    inputRef.current?.focus();
  }

  return (
    <ChatViewport>
      <SideMenu>
        <AppShell className="h-full">
          <AppShell.Header>
            <OfflineNotice />
            <NavigationBar>
              <NavigationBar.Leading><SideMenu.Trigger render={<NavigationBar.Action aria-label="Open menu"><MenuIcon aria-hidden="true" className="size-5" /></NavigationBar.Action>} /></NavigationBar.Leading>
              <NavigationBar.Title><LengthPicker onChange={setLength} value={length} /></NavigationBar.Title>
              <NavigationBar.Trailing><NavigationBar.Action aria-label="New chat" onClick={startChat}><SquarePen aria-hidden="true" className="size-5" /></NavigationBar.Action></NavigationBar.Trailing>
            </NavigationBar>
          </AppShell.Header>
          <AppShell.Main
            data-testid="chat-scroll"
            onScroll={(event) => {
              const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
              // A resize can increase the distance to the end without the reader moving.
              if (scrollHeight - scrollTop - clientHeight < 48) followRef.current = true;
              else if (scrollTop < lastTopRef.current) followRef.current = false;
              lastTopRef.current = scrollTop;
            }}
            ref={scrollRef}
          >
            {chat.messages.length ? (
              <div className="px-5 pb-6 pt-4">
                <h1 className="sr-only">{chat.title}</h1>
                {chat.messages.map((message) => {
                  if (message.role === "user") {
                    return <p className="type-reading ml-auto w-fit max-w-[85%] rounded-[1.375rem] bg-muted px-4 py-2.5 [overflow-wrap:anywhere] [&:not(:first-child)]:mt-7" key={message.id}><span className="sr-only">You said: </span>{message.text}</p>;
                  }
                  const isArriving = arriving?.id === message.id;
                  return (
                    <div aria-busy={isArriving} className="mt-6" data-testid="reply" key={message.id}>
                      {isArriving && arriving.words === 0 ? <p className="type-reading text-muted-foreground">Thinking…</p> : null}
                      <Blocks blocks={isArriving ? takeWords(blocksOf(message), arriving.words) : blocksOf(message)} />
                      {isArriving ? null : (
                        <MessageActions
                          message={message}
                          onDelete={() => updateMessages((messages) => messages.filter(({ id }) => id !== message.id))}
                          onRetry={() => replace(message, length === "short")}
                          onShorten={() => replace(message, true)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex min-h-full flex-col justify-end px-5 pb-5">
                <h1 className="type-title">What can I help with?</h1>
                <ul className="mt-5 grid gap-2">
                  {suggestions.map((suggestion) => (
                    <li key={suggestion}><button className="type-body min-h-12 cursor-pointer rounded-full bg-muted px-4 text-left outline-none transition-colors hover:bg-foreground/8 focus-visible:ring-2 focus-visible:ring-ring" onClick={() => send(suggestion)} type="button">{suggestion}</button></li>
                  ))}
                </ul>
              </div>
            )}
            <p className="sr-only" role="status">{arriving ? "Writing a reply" : ""}</p>
          </AppShell.Main>
          <AppShell.Footer style={{ paddingBottom: "max(4px, var(--pwa-safe-bottom, 0px))" }}>
            <div data-chrome="overlay">
              <form className="mx-3 flex items-end gap-1 rounded-[1.625rem] border border-border bg-background p-1 pl-4 shadow-lg focus-within:border-foreground/30" onSubmit={(event) => { event.preventDefault(); send(draft); }}>
                <textarea
                  aria-label="Message"
                  className="type-body field-sizing-content max-h-32 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 outline-none placeholder:text-muted-foreground"
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
                    event.preventDefault();
                    send(draft);
                  }}
                  placeholder="Ask anything"
                  ref={inputRef}
                  rows={1}
                  value={draft}
                />
                {arriving ? (
                  <button aria-label="Stop" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" key="stop" onClick={stop} type="button"><Square aria-hidden="true" className="size-3.5 fill-current" /></button>
                ) : (
                  <button aria-label="Send" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-default disabled:bg-muted disabled:text-muted-foreground" disabled={!draft.trim()} key="send" type="submit"><ArrowUp aria-hidden="true" className="size-5" /></button>
                )}
              </form>
            </div>
          </AppShell.Footer>
        </AppShell>
        <ChatMenu chats={chats} currentId={chat.id} onNew={startChat} onOpen={open} />
      </SideMenu>
    </ChatViewport>
  );
}
