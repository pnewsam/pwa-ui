"use client";

import * as React from "react";
import { ArrowDownLeft, ArrowUpRight, Bike, Briefcase, Check, ChevronDown, Coffee, Download, Home, Plus, Receipt, RefreshCw, ShoppingBasket, TrainFront, Tv, UserRound, Utensils, type LucideIcon } from "lucide-react";

import { Menu } from "../../../../registry/components/menu/menu";
import { useToast } from "../../../../registry/components/toast/toast";
import { AppShell } from "../../../../registry/components/app-shell/app-shell";
import { BottomSheet } from "../../../../registry/components/bottom-sheet/bottom-sheet";
import { InstallPrompt } from "../../../../registry/components/install-prompt/install-prompt";
import { List } from "../../../../registry/components/list/list";
import { NavigationBar } from "../../../../registry/components/navigation-bar/navigation-bar";
import { PullToRefresh } from "../../../../registry/components/pull-to-refresh/pull-to-refresh";
import { StackNavigator, type StackNavigatorEntry } from "../../../../registry/components/stack-navigator/stack-navigator";
import { TabBar } from "../../../../registry/components/tab-bar/tab-bar";
import { useInstallPrompt } from "../../../../registry/hooks/use-install-prompt";
import { useScrollRestoration } from "../../../../registry/hooks/use-scroll-restoration";
import { DemoFrame, OfflineNotice, type DemoStyle } from "./demo-frame";
import { Avatar, LargeTitle, MoreExamples, primaryButton, quietButton } from "./ui";

type Tab = "home" | "activity" | "account";

type Payment = {
  id: string;
  name: string;
  /** In cents, so that adding up never drifts. Money going out is negative. */
  amount: number;
  day: string;
  time: string;
  category: string;
  Icon: LucideIcon;
  tint: string;
  person?: string;
};

const tints = { green: "#1f7a55", amber: "#a35a00", blue: "#2f62b5", red: "#b23b3b", violet: "#7a4bb0", gray: "#5b5f66" };

const openingPayments: Payment[] = [
  { id: "coffee", name: "Corner Coffee", amount: -485, day: "Today", time: "8:12 AM", category: "Eating out", Icon: Coffee, tint: tints.amber },
  { id: "train", name: "City Transit", amount: -290, day: "Today", time: "7:56 AM", category: "Transport", Icon: TrainFront, tint: tints.blue },
  { id: "groceries", name: "Green Grocer", amount: -6340, day: "Yesterday", time: "6:20 PM", category: "Groceries", Icon: ShoppingBasket, tint: tints.green },
  { id: "maya", name: "Maya", amount: 2400, day: "Yesterday", time: "1:04 PM", category: "From a friend", Icon: UserRound, tint: tints.violet, person: "maya" },
  { id: "ramen", name: "Noodle House", amount: -3175, day: "Friday", time: "7:45 PM", category: "Eating out", Icon: Utensils, tint: tints.red },
  { id: "salary", name: "Paycheck", amount: 241500, day: "Friday", time: "9:00 AM", category: "Income", Icon: Briefcase, tint: tints.green },
  { id: "bike", name: "Bike repair", amount: -5800, day: "Thursday", time: "5:30 PM", category: "Transport", Icon: Bike, tint: tints.blue },
  { id: "tv", name: "Streaming", amount: -1299, day: "Thursday", time: "12:00 PM", category: "Subscriptions", Icon: Tv, tint: tints.gray },
];

/** Payments that arrive, one at a time, when the list is refreshed. */
const newPayments: Omit<Payment, "id" | "day" | "time">[] = [
  { name: "Lunch counter", amount: -1420, category: "Eating out", Icon: Utensils, tint: tints.red },
  { name: "Refund from Green Grocer", amount: 620, category: "Groceries", Icon: ShoppingBasket, tint: tints.green },
];

const people = [
  { id: "maya", name: "Maya", color: "#7a4bb0" },
  { id: "jon", name: "Jon", color: "#a35a00" },
  { id: "priya", name: "Priya", color: "#1f7a55" },
  { id: "sam", name: "Sam", color: "#2f62b5" },
];

const openingBalance = 421860;
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const formatAmount = (cents: number) => dollars.format(cents / 100);
/** With a plus sign or a true minus sign. */
const formatChange = (cents: number) => `${cents > 0 ? "+" : "−"}${formatAmount(Math.abs(cents))}`;

function PaymentIcon({ payment, className = "size-11" }: { payment: Payment; className?: string }) {
  const { Icon, tint } = payment;
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full ${className}`} style={{ background: `color-mix(in oklab, ${tint} 13%, white)`, color: tint }}><Icon className="size-[45%]" /></span>;
}

function PaymentList({ payments, label, onOpen }: { payments: Payment[]; label: string; onOpen: (payment: Payment) => void }) {
  return (
    <List aria-label={label} className="px-2 [--pwa-list-icon-size:2.75rem] [--pwa-list-item-height:4rem]">
      {payments.map((payment) => (
        <List.Item
          description={payment.category}
          icon={<PaymentIcon payment={payment} />}
          key={payment.id}
          onClick={() => onOpen(payment)}
          title={payment.name}
          trailing={<span className={`type-body tabular-nums ${payment.amount > 0 ? "text-[#1f7a55]" : "text-foreground"}`}>{formatChange(payment.amount)}</span>}
        />
      ))}
    </List>
  );
}

function SendMoney({ balance, onSend }: { balance: number; onSend: (personId: string, amount: number) => void }) {
  const formId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [personId, setPersonId] = React.useState(people[0].id);
  const [value, setValue] = React.useState("");
  const amount = Math.round(Number(value) * 100) || 0;
  const tooMuch = amount > balance;
  const person = people.find(({ id }) => id === personId) ?? people[0];

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (amount <= 0 || tooMuch) return;
    onSend(personId, amount);
    setValue("");
    setOpen(false);
  }

  return (
    <BottomSheet onOpenChange={setOpen} open={open}>
      <BottomSheet.Trigger className={primaryButton}><ArrowUpRight aria-hidden="true" className="size-5" />Send</BottomSheet.Trigger>
      <BottomSheet.Content>
        <BottomSheet.Header>
          <BottomSheet.Title>Send money</BottomSheet.Title>
        </BottomSheet.Header>
        <form id={formId} onSubmit={send}>
          <fieldset>
            <legend className="sr-only">Send to</legend>
            <div className="grid grid-cols-4">
              {people.map(({ id, name, color }) => (
                <label className="relative grid cursor-pointer justify-items-center gap-1.5 rounded-2xl py-2 has-checked:bg-muted has-focus-visible:ring-2 has-focus-visible:ring-ring" key={id}>
                  <input checked={personId === id} className="absolute inset-0 cursor-pointer appearance-none opacity-0" name="person" onChange={() => setPersonId(id)} type="radio" value={id} />
                  <Avatar className="size-12" color={color} name={name} />
                  <span className="type-note font-medium">{name}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="mt-5 flex items-center justify-center text-[3rem] font-semibold leading-none">
            <span aria-hidden="true">$</span>
            <span className="sr-only">Amount in dollars</span>
            <input
              aria-describedby={`${formId}-hint`}
              aria-invalid={tooMuch}
              className="w-[calc(var(--digits)*1ch+0.1em)] max-w-[70%] bg-transparent tabular-nums outline-none placeholder:text-muted-foreground"
              data-autofocus=""
              inputMode="decimal"
              onChange={(event) => { if (/^\d{0,5}(\.\d{0,2})?$/.test(event.target.value)) setValue(event.target.value); }}
              placeholder="0"
              style={{ "--digits": Math.max(value.replace(".", "").length, 1) + (value.includes(".") ? 0.5 : 0) } as React.CSSProperties}
              value={value}
            />
          </label>
          <p className={`type-secondary mt-3 text-center ${tooMuch ? "text-destructive" : "text-muted-foreground"}`} id={`${formId}-hint`} role={tooMuch ? "alert" : undefined}>
            {tooMuch ? `That’s more than your ${formatAmount(balance)}` : `${formatAmount(balance)} available`}
          </p>
        </form>
        <BottomSheet.Footer className="sm:[&>*]:flex-1">
          <button className={primaryButton} disabled={amount <= 0 || tooMuch} form={formId} type="submit">{amount > 0 ? `Send ${formatAmount(amount)} to ${person.name}` : "Enter an amount"}</button>
        </BottomSheet.Footer>
      </BottomSheet.Content>
    </BottomSheet>
  );
}

function PaymentDetail({ payment }: { payment: Payment }) {
  const rows = [
    ["Status", "Complete"],
    ["Date", `${payment.day}, ${payment.time}`],
    ["Category", payment.category],
    [payment.amount > 0 ? "Paid into" : "Paid from", "Everyday account"],
  ];
  return (
    <div className="min-h-full bg-background px-5 pb-8 pt-6">
      <div className="grid justify-items-center text-center">
        <PaymentIcon className="size-16" payment={payment} />
        <h1 className="type-headline mt-4">{payment.name}</h1>
        <p className="type-display mt-1">{formatChange(payment.amount)}</p>
      </div>
      <dl className="mt-8 rounded-[1.375rem] bg-muted px-4">
        {rows.map(([name, value]) => (
          <div className="type-body flex min-h-13 items-center justify-between gap-4 border-border [&:not(:last-child)]:border-b" key={name}>
            <dt className="text-muted-foreground">{name}</dt><dd className="text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function HomeScreen({ balance, payments, onOpen, onRefresh, onSend, onAdd, onSeeAll }: {
  balance: number;
  payments: Payment[];
  onOpen: (payment: Payment) => void;
  onRefresh: () => Promise<void>;
  onSend: (personId: string, amount: number) => void;
  onAdd: () => void;
  onSeeAll: () => void;
}) {
  return (
    <PullToRefresh className="h-full" data-testid="money-refresh" onRefresh={onRefresh}>
      <div className="px-5 pb-7 pt-5">
        <h1 className="type-secondary text-muted-foreground">Everyday account</h1>
        <p className="type-display mt-0.5" data-testid="balance">{formatAmount(balance)}</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <SendMoney balance={balance} onSend={onSend} />
          <button className={quietButton} onClick={onAdd} type="button"><Plus aria-hidden="true" className="size-5" />Add $50</button>
        </div>
      </div>
      <div className="flex items-center justify-between pl-5 pr-2">
        <h2 className="type-headline">Latest</h2>
        <button className="type-secondary min-h-11 cursor-pointer rounded-full px-3 font-medium text-primary outline-none hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring" onClick={onSeeAll} type="button">See all</button>
      </div>
      <div className="pb-6"><PaymentList label="Latest payments" onOpen={onOpen} payments={payments.slice(0, 5)} /></div>
    </PullToRefresh>
  );
}

const paymentFilters = ["All", "Incoming", "Outgoing"] as const;

function ActivityScreen({ payments, onOpen }: { payments: Payment[]; onOpen: (payment: Payment) => void }) {
  const [filter, setFilter] = React.useState<(typeof paymentFilters)[number]>("All");
  const visible = payments.filter(({ amount }) => filter === "All" || (filter === "Incoming" ? amount > 0 : amount < 0));
  const days = [...new Set(visible.map(({ day }) => day))];
  return (
    <>
      <div className="flex items-center justify-between pr-4">
        <LargeTitle>Activity</LargeTitle>
        <Menu>
          <Menu.Trigger className="type-secondary flex items-center gap-1 px-2 font-medium text-primary" aria-label={`Filter payments: ${filter}`}>
            {filter}<ChevronDown aria-hidden="true" className="size-4" />
          </Menu.Trigger>
          <Menu.Content label="Filter payments" align="end">
            {paymentFilters.map((option) => (
              <Menu.Item key={option} onSelect={() => setFilter(option)}>
                {option}{filter === option && <Check aria-label="Selected" className="ml-auto" />}
              </Menu.Item>
            ))}
          </Menu.Content>
        </Menu>
      </div>
      <div className="space-y-6 pb-8">
        {days.map((day) => (
          <section key={day}>
            <h2 className="type-headline px-5 pb-1">{day}</h2>
            <PaymentList label={day} onOpen={onOpen} payments={visible.filter((payment) => payment.day === day)} />
          </section>
        ))}
      </div>
    </>
  );
}

function InstallCard() {
  const install = useInstallPrompt();
  if (install.promptType === "native") {
    return <InstallPrompt icon={<Download />} installing={install.status === "prompting"} onInstall={() => { void install.prompt(); }} title="Install this app" />;
  }
  if (install.isInstalled) return null;
  return <InstallPrompt description={install.promptType === "ios-manual" ? undefined : "This browser has no install button to offer. On a phone, you can add the app yourself."} icon={<Download />} mode="manual" title="Install this app" />;
}

function AccountScreen({ style, onStyleChange, onCheckForUpdates }: { style: DemoStyle; onStyleChange: (style: DemoStyle) => void; onCheckForUpdates: () => void }) {
  return (
    <>
      <LargeTitle>Account</LargeTitle>
      <div className="space-y-7 pb-8">
        <fieldset className="px-5">
          <legend className="type-headline">Component style</legend>
          <div className="demo-segmented mt-3" data-count="2">
            {(["soft", "classic"] as const).map((option) => (
              <label key={option}><input checked={style === option} name="demo-style" onChange={() => onStyleChange(option)} type="radio" value={option} />{option === "soft" ? "Soft" : "Classic"}</label>
            ))}
          </div>
        </fieldset>
        <div className="space-y-2.5 px-4">
          <InstallCard />
          <button className={`${quietButton} w-full`} onClick={onCheckForUpdates} type="button"><RefreshCw aria-hidden="true" className="size-5" />Check for updates</button>
        </div>
        <MoreExamples current="money" />
      </div>
    </>
  );
}

export function MoneyApp() {
  const [tab, setTab] = React.useState<Tab>("home");
  const [payments, setPayments] = React.useState(openingPayments);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [refreshes, setRefreshes] = React.useState(0);
  const [style, setStyle] = React.useState<DemoStyle>("soft");
  const [sampleUpdate, setSampleUpdate] = React.useState(false);
  const toast = useToast();
  const { ref: accountRef } = useScrollRestoration("demo-money:account", { storage: "session" });
  const opened = payments.find(({ id }) => id === openId) ?? null;
  const openingTotal = openingPayments.reduce((total, { amount }) => total + amount, 0);
  const balance = openingBalance - openingTotal + payments.reduce((total, { amount }) => total + amount, 0);

  function add(payment: Omit<Payment, "id" | "day" | "time">) {
    setPayments((current) => [{ ...payment, id: `added-${current.length}`, day: "Today", time: "Just now" }, ...current]);
  }

  async function refresh() {
    await new Promise((resolve) => setTimeout(resolve, 500));
    add(newPayments[refreshes % newPayments.length]);
    setRefreshes(refreshes + 1);
  }

  function send(personId: string, amount: number) {
    const person = people.find(({ id }) => id === personId) ?? people[0];
    add({ name: person.name, amount: -amount, category: "To a friend", Icon: UserRound, tint: person.color, person: person.id });
    toast.add({ type: "success", title: `${formatAmount(amount)} sent to ${person.name}` });
  }

  React.useEffect(() => {
    const preview = () => toast.add({ id: "preview", type: "info", title: "You’re viewing a demo account" });
    document.addEventListener("demo:preview-toast", preview);
    return () => document.removeEventListener("demo:preview-toast", preview);
  }, [toast]);

  function topUp() {
    add({ name: "Added money", amount: 5000, category: "From savings", Icon: ArrowDownLeft, tint: tints.green });
    toast.add({ type: "success", title: "$50.00 added" });
  }

  function selectTab(next: Tab) {
    setOpenId(null);
    setTab(next);
  }

  const openPayment = (payment: Payment) => setOpenId(payment.id);
  const root: StackNavigatorEntry = tab === "home"
    ? { key: "home", label: "Home", content: <HomeScreen balance={balance} onAdd={topUp} onOpen={openPayment} onRefresh={refresh} onSeeAll={() => selectTab("activity")} onSend={send} payments={payments} /> }
    : { key: "activity", label: "Activity", content: <ActivityScreen onOpen={openPayment} payments={payments} /> };
  const entries = opened ? [root, { key: opened.id, label: opened.name, content: <PaymentDetail payment={opened} /> }] : [root];

  return (
    <DemoFrame app="money" onSampleUpdateDone={() => setSampleUpdate(false)} sampleUpdate={sampleUpdate} style={style}>
      <AppShell className="h-full">
        <AppShell.Header>
          <OfflineNotice />
          <NavigationBar>
            <NavigationBar.Leading>{opened ? <NavigationBar.BackButton aria-label="Back to payments" onClick={() => setOpenId(null)} /> : null}</NavigationBar.Leading>
            <NavigationBar.Title>{opened ? "Payment" : tab === "home" ? "Money" : null}</NavigationBar.Title>
          </NavigationBar>
        </AppShell.Header>
        <AppShell.Main className="overflow-hidden">
          {tab === "account" ? (
            <section className="h-full overflow-y-auto" data-pwa-scroll-view="" ref={accountRef}><AccountScreen onCheckForUpdates={() => setSampleUpdate(true)} onStyleChange={setStyle} style={style} /></section>
          ) : <StackNavigator backGesture="auto" entries={entries} key={tab} onPop={() => setOpenId(null)} />}
        </AppShell.Main>
        <AppShell.Footer keyboardBehavior="hide">
          <TabBar>
            <TabBar.Item active={tab === "home"} icon={<Home />} label="Home" onClick={() => selectTab("home")} />
            <TabBar.Item active={tab === "activity"} icon={<Receipt />} label="Activity" onClick={() => selectTab("activity")} />
            <TabBar.Item active={tab === "account"} icon={<UserRound />} label="Account" onClick={() => selectTab("account")} />
          </TabBar>
        </AppShell.Footer>
      </AppShell>
    </DemoFrame>
  );
}
