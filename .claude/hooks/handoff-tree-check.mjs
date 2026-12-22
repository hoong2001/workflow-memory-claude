#!/usr/bin/env node
// Stop hook: a reply that reports "✅ Done" must draw the handoff as a tree.
// Shape: .claude/skills/_shared-conventions.md -> Handoff. Blocks once, never loops.
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8") || "{}");
const reply = input.last_assistant_message || "";

const reportsDone = /✅\s*\**Done/.test(reply);
const drawsTree = reply.includes("└─");

if (!input.stop_hook_active && reportsDone && !drawsTree) {
  console.log(JSON.stringify({
    decision: "block",
    reason: "The handoff is a list. Re-send it as the tree inside a ```text fence "
      + "(.claude/skills/_shared-conventions.md, Handoff).",
  }));
}
