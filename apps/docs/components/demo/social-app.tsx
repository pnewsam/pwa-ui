"use client";

import * as React from "react";
import { ArrowUp, Bell, Bookmark, BookmarkCheck, Ellipsis, EyeOff, Heart, House, MessageCircle, Plus, Trash2, UserPlus, UserRound } from "lucide-react";

import { Menu } from "../../../../registry/components/menu/menu";
import { useToast } from "../../../../registry/components/toast/toast";
import { AppShell } from "../../../../registry/components/app-shell/app-shell";
import { BottomSheet } from "../../../../registry/components/bottom-sheet/bottom-sheet";
import { KeyboardAvoidingView } from "../../../../registry/components/keyboard-avoiding-view/keyboard-avoiding-view";
import { List } from "../../../../registry/components/list/list";
import { NavigationBar } from "../../../../registry/components/navigation-bar/navigation-bar";
import { PullToRefresh } from "../../../../registry/components/pull-to-refresh/pull-to-refresh";
import { StackNavigator, type StackNavigatorEntry } from "../../../../registry/components/stack-navigator/stack-navigator";
import { TabBar } from "../../../../registry/components/tab-bar/tab-bar";
import { DemoFrame, OfflineNotice } from "./demo-frame";
import { Art, type ArtName } from "./social-art";
import { Avatar, iconButton, LargeTitle, MoreExamples, primaryButton } from "./ui";

type Tab = "home" | "alerts" | "profile";
type PersonId = keyof typeof people;
type Comment = { id: string; by: PersonId; text: string };
type Post = {
  id: string;
  by: PersonId;
  time: string;
  text: string;
  art?: { name: ArtName; description: string };
  likes: number;
  liked?: boolean;
  saved?: boolean;
  comments: Comment[];
};

const people = {
  you: { name: "You", color: "#3f3f46" },
  noor: { name: "Noor Haddad", color: "#a8324e" },
  theo: { name: "Theo Lind", color: "#2f62b5" },
  ines: { name: "Inês Duarte", color: "#a35a00" },
  kofi: { name: "Kofi Mensah", color: "#1f7a55" },
};

const comment = (id: string, by: PersonId, text: string): Comment => ({ id, by, text });

const openingPosts: Post[] = [
  {
    id: "lake", by: "noor", time: "25 min", likes: 48,
    text: "Swam before breakfast. Cold enough to forget my own name, and I’d do it again tomorrow.",
    art: { name: "lake", description: "Sunrise over a still mountain lake" },
    comments: [comment("lake-1", "theo", "You are braver than me."), comment("lake-2", "you", "Did you at least bring a towel?")],
  },
  {
    id: "bread", by: "theo", time: "2 h", likes: 31,
    text: "Fourth sourdough attempt. It finally rose, so naturally I dropped it.",
    comments: [comment("bread-1", "kofi", "Five-second rule applies to bread."), comment("bread-2", "you", "Did it bounce?"), comment("bread-3", "theo", "It did not.")],
  },
  {
    id: "bowls", by: "ines", time: "5 h", likes: 112,
    text: "First set out of the new kiln. The blue one came out darker than I planned, and now it’s my favorite.",
    art: { name: "bowls", description: "Three glazed ceramic pots on a wooden shelf" },
    comments: [comment("bowls-1", "kofi", "The blue one is perfect."), comment("bowls-2", "you", "Do you ever sell these?"), comment("bowls-3", "ines", "Saturday market, if I pack in time!")],
  },
  {
    id: "desk", by: "kofi", time: "Yesterday", likes: 67,
    text: "Moved the desk to the window. I have done no work, but I have met every dog on this street.",
    art: { name: "window", description: "A plant and a steaming mug on a sunny windowsill" },
    comments: [comment("desk-1", "theo", "This is the correct use of a desk.")],
  },
];

/** Posts that arrive, one at a time, when the feed is refreshed. */
const newPosts: Pick<Post, "by" | "text" | "likes">[] = [
  { by: "kofi", text: "Update: one of the dogs is called Kevin.", likes: 12 },
  { by: "ines", text: "Market on Saturday. I packed in time.", likes: 9 },
];

const alerts: { id: string; by: PersonId; text: string; time: string; Icon: typeof Heart; post?: string }[] = [
  { id: "alert-1", by: "ines", text: "liked your comment", time: "10 min", Icon: Heart, post: "bowls" },
  { id: "alert-2", by: "theo", text: "replied to you", time: "1 h", Icon: MessageCircle, post: "bread" },
  { id: "alert-3", by: "kofi", text: "started following you", time: "3 h", Icon: UserPlus },
  { id: "alert-4", by: "noor", text: "liked your comment", time: "Yesterday", Icon: Heart, post: "lake" },
];

function PostMenu({ post, onSave, onRemove }: { post: Post; onSave: () => void; onRemove: () => void }) {
  const own = post.by === "you";
  return (
    <Menu mobileSheet>
      <Menu.Trigger aria-label={`More for ${own ? "your" : `${people[post.by].name}’s`} post`} className={`${iconButton} -mr-2.5`}><Ellipsis aria-hidden="true" className="size-5" /></Menu.Trigger>
      <Menu.Content label={own ? "Your post" : `Post by ${people[post.by].name}`} align="end">
        <Menu.Item onSelect={onSave}>{post.saved ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}{post.saved ? "Remove from saved" : "Save post"}</Menu.Item>
        <Menu.Item onSelect={onRemove} variant="destructive">{own ? <Trash2 aria-hidden="true" /> : <EyeOff aria-hidden="true" />}{own ? "Delete post" : "Hide post"}</Menu.Item>
      </Menu.Content>
    </Menu>
  );
}

type PostActions = { onOpen?: () => void; onChange: (change: Partial<Post>) => void; onRemove: () => void };

function PostCard({ post, onOpen, onChange, onRemove }: { post: Post } & PostActions) {
  const { name, color } = people[post.by];
  return (
    <article aria-label={`Post by ${name}`} className="px-5 pb-2 pt-4">
      <header className="flex items-center gap-3">
        <Avatar color={color} name={name} />
        <div className="min-w-0 flex-1">
          <h2 className="type-body truncate font-semibold">{name}</h2>
          <p className="type-note text-muted-foreground">{post.time}{post.saved ? ", saved" : ""}</p>
        </div>
        <PostMenu onRemove={onRemove} onSave={() => onChange({ saved: !post.saved })} post={post} />
      </header>
      <p className="type-reading mt-2.5 [overflow-wrap:anywhere]">{post.text}</p>
      {post.art ? <div aria-label={post.art.description} className="mt-3 aspect-[4/3] overflow-hidden rounded-[1.375rem]" role="img"><Art name={post.art.name} /></div> : null}
      <footer className="type-secondary -ml-3 mt-1 flex text-muted-foreground">
        <button aria-label={`Like, ${post.likes}`} aria-pressed={Boolean(post.liked)} className="flex min-h-11 min-w-16 cursor-pointer items-center gap-1.5 rounded-full px-3 tabular-nums outline-none hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-primary" onClick={() => onChange({ liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) })} type="button">
          <Heart aria-hidden="true" className={`size-[1.375rem] ${post.liked ? "fill-current" : ""}`} />{post.likes}
        </button>
        {onOpen ? (
          <button aria-label={`Comments, ${post.comments.length}`} className="flex min-h-11 min-w-16 cursor-pointer items-center gap-1.5 rounded-full px-3 tabular-nums outline-none hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring" onClick={onOpen} type="button">
            <MessageCircle aria-hidden="true" className="size-[1.375rem]" />{post.comments.length}
          </button>
        ) : null}
      </footer>
    </article>
  );
}

function PostDetail({ post, ...actions }: { post: Post } & PostActions) {
  return (
    <div className="min-h-full bg-background pb-6">
      <h1 className="sr-only">Post by {people[post.by].name}</h1>
      <PostCard post={post} {...actions} />
      <h2 className="type-headline px-5 pb-2 pt-3">{post.comments.length ? "Comments" : "No comments yet"}</h2>
      <ul className="space-y-5 px-5 pt-1">
        {post.comments.map(({ id, by, text }) => (
          <li className="flex gap-3" key={id}>
            <Avatar className="size-9 text-[0.9375rem]" color={people[by].color} name={people[by].name} />
            <div className="min-w-0 flex-1"><p className="type-secondary font-semibold">{people[by].name}</p><p className="type-body [overflow-wrap:anywhere]">{text}</p></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NewPost({ onPost }: { onPost: (text: string) => void }) {
  const formId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    onPost(text.trim());
    setText("");
    setOpen(false);
  }

  return (
    <BottomSheet onOpenChange={setOpen} open={open}>
      <BottomSheet.Trigger render={<NavigationBar.Action aria-label="New post"><Plus aria-hidden="true" className="size-5" /></NavigationBar.Action>} />
      <BottomSheet.Content>
        <BottomSheet.Header><BottomSheet.Title>New post</BottomSheet.Title></BottomSheet.Header>
        <form id={formId} onSubmit={submit}>
          <textarea aria-label="Post text" className="type-reading min-h-32 w-full resize-none rounded-2xl bg-muted p-4 outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" maxLength={280} onChange={(event) => setText(event.target.value)} placeholder="What’s happening?" value={text} />
        </form>
        <BottomSheet.Footer className="mt-2 sm:[&>*]:flex-1"><button className={primaryButton} disabled={!text.trim()} form={formId} type="submit">Post</button></BottomSheet.Footer>
      </BottomSheet.Content>
    </BottomSheet>
  );
}

function CommentBox({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = React.useState("");
  return (
    <KeyboardAvoidingView data-chrome="overlay">
      <form
        className="mx-3 mb-2 flex items-center gap-1 rounded-full border border-border bg-background p-1 pl-4 shadow-lg focus-within:border-foreground/30"
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          onSend(text.trim());
          setText("");
        }}
      >
        <input aria-label="Add a comment" className="type-body min-h-11 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" onChange={(event) => setText(event.target.value)} placeholder="Add a comment" value={text} />
        <button aria-label="Send comment" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-default disabled:bg-muted disabled:text-muted-foreground" disabled={!text.trim()} type="submit"><ArrowUp aria-hidden="true" className="size-5" /></button>
      </form>
    </KeyboardAvoidingView>
  );
}

export function SocialApp() {
  const [tab, setTab] = React.useState<Tab>("home");
  const toast = useToast();
  const [posts, setPosts] = React.useState(openingPosts);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [seenAlerts, setSeenAlerts] = React.useState(false);
  const [refreshes, setRefreshes] = React.useState(0);
  const nextIdRef = React.useRef(0);
  const opened = posts.find(({ id }) => id === openId) ?? null;
  const own = posts.filter(({ by }) => by === "you");
  const saved = posts.filter((post) => post.saved);

  function change(id: string, update: Partial<Post>) {
    setPosts((current) => current.map((post) => post.id === id ? { ...post, ...update } : post));
    if (update.saved !== undefined) {
      toast.add({ title: update.saved ? "Post saved" : "Removed from saved", type: "success", timeout: 2200 });
    }
  }

  function add(post: Pick<Post, "by" | "text" | "likes">) {
    const id = `post-${nextIdRef.current++}`;
    setPosts((current) => [{ ...post, id, time: "Just now", comments: [] }, ...current]);
  }

  function remove(post: Post) {
    const nextId = posts[posts.indexOf(post) + 1]?.id;
    setOpenId(null);
    setPosts((current) => current.filter((item) => item.id !== post.id));
    toast.add({
      title: post.by === "you" ? "Post deleted" : "Post hidden",
      actionProps: {
        children: "Undo",
        onClick: () => setPosts((current) => {
          const next = current.findIndex((item) => item.id === nextId);
          const index = next < 0 ? current.length : next;
          return [...current.slice(0, index), post, ...current.slice(index)];
        }),
      },
    });
  }

  async function refresh() {
    await new Promise((resolve) => setTimeout(resolve, 500));
    add(newPosts[refreshes % newPosts.length]);
    setRefreshes(refreshes + 1);
  }

  function selectTab(next: Tab) {
    setOpenId(null);
    setTab(next);
    if (next === "alerts") setSeenAlerts(true);
  }

  const actionsFor = (post: Post): PostActions => ({ onOpen: () => setOpenId(post.id), onChange: (update) => change(post.id, update), onRemove: () => remove(post) });
  const cards = (items: Post[]) => <div className="divide-y divide-border/70">{items.map((post) => <PostCard key={post.id} post={post} {...actionsFor(post)} />)}</div>;

  const roots: Record<Tab, StackNavigatorEntry> = {
    home: { key: "feed", label: "Feed", content: <PullToRefresh className="h-full" data-testid="social-refresh" onRefresh={refresh}><h1 className="sr-only">Feed</h1><div className="pb-6">{cards(posts)}</div></PullToRefresh> },
    alerts: {
      key: "alerts", label: "Alerts", content: (
        <>
          <LargeTitle>Alerts</LargeTitle>
          <List className="px-2 pb-8 [--pwa-list-icon-size:2.75rem] [--pwa-list-item-height:4rem]">
            {alerts.map(({ id, by, text, time, Icon, post }) => {
              const target = posts.find((item) => item.id === post);
              return <List.Item description={`${text}, ${time}`} icon={<Avatar color={people[by].color} name={people[by].name} />} key={id} onClick={target ? () => setOpenId(target.id) : undefined} title={people[by].name} trailing={<Icon aria-hidden="true" />} />;
            })}
          </List>
        </>
      ),
    },
    profile: {
      key: "profile", label: "Profile", content: (
        <div className="pb-8">
          <div className="flex items-center gap-4 px-5 pb-6 pt-6">
            <Avatar className="size-20 text-[2rem]" color={people.you.color} name="You" />
            <div><h1 className="type-title">You</h1><p className="type-secondary mt-0.5 text-muted-foreground">{own.length} {own.length === 1 ? "post" : "posts"}, {saved.length} saved</p></div>
          </div>
          {own.length || saved.length ? cards([...own, ...saved.filter(({ by }) => by !== "you")]) : <p className="type-body mx-5 rounded-[1.375rem] bg-muted px-4 py-4 text-muted-foreground">Posts you write or save will show up here.</p>}
          <div className="mt-7"><MoreExamples current="social" /></div>
        </div>
      ),
    },
  };
  const entries = opened ? [roots[tab], { key: opened.id, label: "Post", content: <PostDetail post={opened} {...actionsFor(opened)} onOpen={undefined} /> }] : [roots[tab]];

  return (
    <DemoFrame app="social">
      <AppShell className="h-full">
        <AppShell.Header>
          <OfflineNotice />
          <NavigationBar>
            <NavigationBar.Leading>{opened ? <NavigationBar.BackButton aria-label="Back" onClick={() => setOpenId(null)} /> : null}</NavigationBar.Leading>
            <NavigationBar.Title>{opened ? "Post" : tab === "home" ? "Feed" : null}</NavigationBar.Title>
            <NavigationBar.Trailing>{tab === "home" && !opened ? <NewPost onPost={(text) => add({ by: "you", text, likes: 0 })} /> : null}</NavigationBar.Trailing>
          </NavigationBar>
        </AppShell.Header>
        <AppShell.Main className="overflow-hidden"><StackNavigator backGesture="auto" entries={entries} key={tab} onPop={() => setOpenId(null)} /></AppShell.Main>
        <AppShell.Footer keyboardBehavior={opened ? "none" : "hide"}>
          {opened ? (
            <CommentBox key={opened.id} onSend={(text) => change(opened.id, { comments: [...opened.comments, comment(`comment-${nextIdRef.current++}`, "you", text)] })} />
          ) : (
            <TabBar>
              <TabBar.Item active={tab === "home"} icon={<House />} label="Home" onClick={() => selectTab("home")} />
              <TabBar.Item active={tab === "alerts"} badge={seenAlerts ? undefined : 3} badgeLabel={seenAlerts ? undefined : "3 new"} icon={<Bell />} label="Alerts" onClick={() => selectTab("alerts")} />
              <TabBar.Item active={tab === "profile"} icon={<UserRound />} label="Profile" onClick={() => selectTab("profile")} />
            </TabBar>
          )}
        </AppShell.Footer>
      </AppShell>
    </DemoFrame>
  );
}
