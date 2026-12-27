export type Block =
  | { kind: "text"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "code"; text: string };

/** Every reply has a longer and a shorter version, for the answer length and "Make it shorter". */
export type Reply = { full: Block[]; short: Block[] };

export type Message = { id: string; role: "user"; text: string } | { id: string; role: "assistant"; reply: Reply; short: boolean; /** How many words had arrived when it was stopped. */ stoppedAt?: number };

export type Chat = { id: string; title: string; messages: Message[] };

const text = (value: string): Block => ({ kind: "text", text: value });
const heading = (value: string): Block => ({ kind: "heading", text: value });
const list = (...items: string[]): Block => ({ kind: "list", items });

const dinners: Reply = {
  full: [
    text("Here are three that share ingredients, so you only shop once."),
    heading("Monday: lemon chickpea pasta"),
    text("Toss hot pasta with chickpeas, lemon, garlic, and a handful of spinach. About 20 minutes."),
    heading("Tuesday: sheet-pan peppers and feta"),
    text("Roast peppers, onion, and the rest of the chickpeas, then crumble feta on top. Serve with bread."),
    heading("Wednesday: spinach and feta omelette"),
    text("This uses up whatever is left. Ten minutes, one pan."),
  ],
  short: [list("**Monday:** lemon chickpea pasta", "**Tuesday:** roasted peppers and feta", "**Wednesday:** spinach and feta omelette")],
};

const shopping: Reply = {
  full: [
    text("You may already have pasta, garlic, and olive oil. The rest is short:"),
    list("2 cans of chickpeas", "1 bag of spinach", "4 peppers and 1 red onion", "1 block of feta", "2 lemons", "6 eggs", "A loaf of bread"),
    text("Buy the bread on Tuesday if you can, so it’s fresh."),
  ],
  short: [text("Chickpeas, spinach, peppers, a red onion, feta, lemons, eggs, and bread.")],
};

const lisbon: Reply = {
  full: [
    text("Three days is enough to see a lot without rushing."),
    list("**Day 1:** Walk Alfama in the morning, before it gets hot. Watch the sunset from Graça.", "**Day 2:** Take the train to Sintra. Go early, because the palaces fill up by eleven.", "**Day 3:** Spend the morning in Belém, then eat your way around Campo de Ourique."),
    text("Wear shoes with grip. The pavements are polished stone, and most of them slope."),
  ],
  short: [text("**Day 1:** Alfama and Graça. **Day 2:** Sintra by train. **Day 3:** Belém and Campo de Ourique.")],
};

const closures: Reply = {
  full: [
    text("A closure is a function that remembers the variables around it, even after the code that created them has finished."),
    { kind: "code", text: "function counter() {\n  let count = 0\n  return () => ++count\n}\n\nconst next = counter()\nnext() // 1\nnext() // 2" },
    text("`counter` has already returned, but `next` can still reach `count`. Nothing else can, which makes closures a simple way to keep something private."),
  ],
  short: [text("A closure is a function that keeps access to the variables around it, even after the outer function has returned.")],
};

const thanks: Reply = {
  full: [
    text("Here’s a draft:"),
    text("“Hi Sam, thank you for looking after the plants while we were away. The basil has never looked better, and coming home to a tidy kitchen was a lovely surprise. Dinner is on us next week.”"),
    text("Want it a little more formal, or shorter for a text message?"),
  ],
  short: [text("“Thank you for looking after the plants, Sam! The basil has never looked better. Dinner is on us next week.”")],
};

const scripted: Reply = {
  full: [
    text("I can’t really answer that one. This is a demo of the interface, so my replies are written in advance and nothing you type leaves this page."),
    text("In your own app, this is where your model’s answer would stream in. Start a new chat to try one of the prepared questions."),
  ],
  short: [text("This is a demo, so my replies are written in advance. Start a new chat to try a prepared question.")],
};

const prepared: Record<string, Reply> = {
  "Plan three easy dinners": dinners,
  "Three days in Lisbon": lisbon,
  "Explain closures in JavaScript": closures,
  "Write a thank-you note": thanks,
  "Can you make a shopping list?": shopping,
};

export const suggestions = ["Plan three easy dinners", "Three days in Lisbon", "Explain closures in JavaScript", "Write a thank-you note"];

export function replyTo(question: string): Reply {
  return prepared[question] ?? (/shopping|list|groceries/i.test(question) ? shopping : scripted);
}

const exchange = (id: string, title: string, question: string, reply: Reply): Chat => ({
  id,
  title,
  messages: [{ id: `${id}-question`, role: "user", text: question }, { id: `${id}-answer`, role: "assistant", reply, short: false }],
});

export const initialChats: Chat[] = [
  exchange("dinners", "Easy dinners", "Plan three easy dinners for this week. We have about half an hour each night.", dinners),
  exchange("lisbon", "Three days in Lisbon", "What should we do with three days in Lisbon?", lisbon),
  exchange("closures", "Closures in JavaScript", "Explain closures like I’m new to JavaScript.", closures),
  exchange("thanks", "Thank-you note for Sam", "Write a thank-you note to a neighbor who watered our plants.", thanks),
];

export function countWords(blocks: Block[]) {
  return blocks.reduce((total, block) => total + (block.kind === "list" ? block.items : [block.text]).join(" ").split(/\s+/).length, 0);
}

/** The first words of a reply, for showing it as it arrives. */
export function takeWords(blocks: Block[], count: number): Block[] {
  const taken: Block[] = [];
  let left = count;
  const take = (value: string) => {
    const words = value.match(/\S+\s*/g) ?? [];
    const kept = words.slice(0, left).join("");
    left -= Math.min(left, words.length);
    return kept;
  };
  for (const block of blocks) {
    if (left <= 0) break;
    if (block.kind !== "list") {
      taken.push({ ...block, text: take(block.text) });
      continue;
    }
    const items: string[] = [];
    for (const item of block.items) {
      if (left <= 0) break;
      items.push(take(item));
    }
    taken.push({ ...block, items });
  }
  return taken;
}

export function toPlainText(blocks: Block[]) {
  return blocks.map((block) => block.kind === "list" ? block.items.map((item) => `- ${item}`).join("\n") : block.text).join("\n\n").replaceAll("**", "");
}
