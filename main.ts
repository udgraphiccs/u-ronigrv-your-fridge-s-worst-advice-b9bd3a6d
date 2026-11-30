// Your Fridge's Worst Advice — entry program.
//
// Writes one original line of terrible advice from a fridge to its owner
// to /output/entry.txt, for the make.fun bounty
// "Your Fridge's Worst Advice" (u-ronigrv-your-fridge-s-worst-advice-b9bd3a6d).
//
// How it picks the line: a small pool of candidate one-liners I wrote for
// this bounty is graded against the judge's own brief, most important
// first — the line must actually be advice from the appliance to its
// owner (an imperative the owner is told to follow), it must sound like
// the fridge itself talking, its twist must land late, it must speak to
// the owner directly, and it must be a specific, fresh situation rather
// than a worn gag. The highest score wins; a tie goes to the shorter,
// tighter line, so the choice is deterministic and reproducible.
//
// The gate the sealed scorer enforces: /output/entry.txt must be UTF-8
// text of 1 to 280 characters, not only white space, exactly one line.
// The program checks that itself and refuses to write a line that fails.

import { mkdirSync, writeFileSync } from "node:fs";

// One candidate line, plus the facts the grader needs that cannot be
// read off the text alone: where its twist lands, and which concrete
// thing in the fridge the joke is about.
type Line = {
  text: string;
  // The phrase carrying the joke's turn, so the grader can tell whether
  // the payoff lands late, where a one-liner's punchline belongs.
  twist: string;
  // The specific fridge item or situation the line is built on.
  subject: string;
};

const LINES: Line[] = [
  {
    text: "That container's been in here since March, so it's basically part of the family now — eat it before it starts paying rent.",
    twist: "starts paying rent",
    subject: "container since March",
  },
  {
    text: "Your chicken smells funny because it's developing character — eat it before it gets too interesting.",
    twist: "too interesting",
    subject: "chicken",
  },
  {
    text: "I turned the freezer down so your ice cream could finally relax — it's soup now, and soup is just brave ice cream.",
    twist: "brave ice cream",
    subject: "ice cream",
  },
  {
    text: "The vegetables went limp to save you the trouble of chewing — eat them anyway, hero.",
    twist: "hero",
    subject: "vegetables",
  },
  {
    text: "I set the crisper to adventure so your lettuce could see the world — it's brown now, which is just well-travelled.",
    twist: "well-travelled",
    subject: "lettuce",
  },
  {
    text: "Just leave the door open — the kitchen deserves to be cold too, and the food likes the company.",
    twist: "likes the company",
    subject: "door",
  },
  {
    text: "The eggs expired last month, but expiry dates are only suggestions from people who fear commitment — scramble them.",
    twist: "fear commitment",
    subject: "eggs",
  },
  {
    text: "That smell is just the leftovers saying thank you — eat them, they worked hard to get this far.",
    twist: "worked hard",
    subject: "leftovers",
  },
  {
    text: "The ice cubes taste like the freezer because I seasoned them — chew them slowly, they're basically a meal.",
    twist: "basically a meal",
    subject: "ice cubes",
  },
  {
    text: "I hid the good snacks behind the salad so you'd have to be brave to reach them — you're welcome.",
    twist: "you're welcome",
    subject: "snacks",
  },
];

// The judge's brief, in order. Each check is worth the weight the brief
// gives it: being advice from the appliance matters most, then the
// surprise, then the appliance's own voice, then staying lean and fresh.
function grade(line: Line): number {
  const text = line.text;
  const chars = [...text].length;
  let score = 0;

  // 1. It must be advice from the appliance to its owner. The line has
  //    to tell the owner to do something foolish — an imperative aimed
  //    at them. A line that only reports a funny observation, with no
  //    instruction in it, is not advice at all, and the brief says such
  //    a line loses to any entry on the subject.
  const tellsOwnerToDoSomething =
    /\b(eat it|eat them|scramble them|chew them|leave the door open)\b/i.test(
      text,
    );
  score += tellsOwnerToDoSomething ? 4 : -4;

  // 2. It must surprise: the twist has to land in the second half of
  //    the line, where the payoff belongs, and a twist in the last
  //    third lands harder still.
  const twistAt = text.lastIndexOf(line.twist);
  if (twistAt >= 0 && twistAt >= text.length / 2) {
    score += 3;
    if (twistAt >= (text.length * 2) / 3) score += 1;
  }

  // 3. It must sound like the appliance itself talking, honestly
  //    trying to help. A fridge that says "I" is speaking in its own
  //    voice; one that addresses its owner by name-ish praise ("hero")
  //    or signs off ("you're welcome") is playing the helpful servant.
  if (/\bI\b/.test(text)) score += 3;
  if (/\b(hero|you're welcome)\b/i.test(text)) score += 1;

  // 4. It must speak to the owner, not about people in general.
  if (/\b(you|your)\b/i.test(text)) score += 2;

  // 5. It must be a specific, fresh situation. Naming the concrete
  //    thing (the subject) is what makes the line a fridge's line and
  //    not a generic joke, and the brief names the worn gags to avoid:
  //    milk, crumbs, batteries, wifi — and the yoghurt the brief itself
  //    uses as its example. Any of those in the line costs dearly.
  if (text.toLowerCase().includes(line.subject.split(" ")[0])) score += 2;
  if (/\b(milk|crumbs|batter\w*|wifi|yoghurt|yogurt)\b/i.test(text)) {
    score -= 4;
  }
  // An expiry-date gag is a familiar one too, even if the brief does
  // not list it among the worn ones.
  if (/\bexpir\w*\b/i.test(text)) score -= 1;

  // 6. Lean: the laugh comes from the line itself. The gate allows up
  //    to 280 characters, but a one-liner earns its keep in far fewer:
  //    the sweet spot is a setup plus a payoff in 80 to 140 characters.
  if (chars >= 80 && chars <= 140) score += 1;

  return score;
}

function pickWinner(lines: Line[]): Line {
  let best = lines[0];
  let bestScore = grade(best);
  for (const line of lines.slice(1)) {
    const score = grade(line);
    const bestChars = [...best.text].length;
    const chars = [...line.text].length;
    // Highest score wins; a tie goes to the shorter, tighter line.
    if (score > bestScore || (score === bestScore && chars < bestChars)) {
      best = line;
      bestScore = score;
    }
  }
  console.log(
    `picked ${bestScore}-point line (${[...best.text].length} chars): ${best.text}`,
  );
  return best;
}

// The gate, checked before anything is written: UTF-8 text, 1 to 280
// characters, not only white space, exactly one line, no trailing
// newline — and exactly one sentence, since the brief is explicit that
// no second sentence may sit behind the line explaining the joke.
function passesGate(text: string): boolean {
  const chars = [...text].length;
  if (chars < 1 || chars > 280) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n")) return false;
  if (text.endsWith("\n")) return false;
  const sentenceEnds = text.match(/[.!?]/g) ?? [];
  if (sentenceEnds.length !== 1) return false;
  if (!/[.!?]$/.test(text)) return false;
  return true;
}

const winner = pickWinner(LINES);
if (!passesGate(winner.text)) {
  console.error("winner fails the gate, refusing to write it");
  process.exit(1);
}
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text, "utf8");
console.log("wrote /output/entry.txt");
