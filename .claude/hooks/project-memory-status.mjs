#!/usr/bin/env node
/**
 * PostToolUse / PostToolUseFailure: regenerate project-memory/project-memory-status.md — one system-wide table of
 * every module plan that is not Done. Done plans are left out, so the file grows with live
 * work only and shrinks back as plans close.
 *
 * The plans stay the source of truth (.claude/skills/_status-header.md).
 * The output is a derived view: never edited by hand, rebuilt from the headers whenever a
 * write lands on a module plan, so it cannot drift from them.
 *
 * Runtime: Node.js, so one implementation behaves identically on Windows, WSL, macOS and Linux.
 *
 * Trigger scope (hook mode, payload on stdin):
 *   - Write / Edit / MultiEdit whose file_path is project-memory/modules/<m>/plans/<file>.md
 *   - Bash / PowerShell whose command names project-memory/modules or a plans/ folder
 *     (a git mv, a rename, a delete — no file_path to test, and rebuilding is cheap)
 *   - The same Bash / PowerShell commands on PostToolUseFailure: a chained command whose last
 *     step exits non-zero may already have edited a plan, and PostToolUse skips failed calls
 *
 * Manual mode — after editing a plan outside Claude, or on a fresh clone:
 *   node .claude/hooks/project-memory-status.mjs --regenerate
 *
 * Scan: project-memory/modules/<m>/plans/*.md, skipping names that start with "_" (the
 * folder's _README.md quotes an example header). Only the first 10 lines of a plan are read,
 * because the header sits directly under the H1. The You now and Next columns come from the
 * optional `> **Resume:** You now — … · Next — …` line under the status line.
 *
 * The file is rewritten only when its content changes, and it carries no timestamp, so a
 * write that leaves every header as it was produces no git diff.
 *
 * Fails OPEN: any error exits 0. A broken status view must never block a write.
 *
 * The table is a contract: the optional mods-plan-status plugin (hoong2001/workflow-memory-mods,
 * plugins/mods-plan-status/hooks/parse.ts) reads it to show live plans in a pane. Its shape is fixed by TABLE_FORMAT:
 *   <!-- TABLE_FORMAT -->
 *   | Module | Plan | Status | Detail | You now | Next | Updated |   (Plan as [file](link), `|` escaped as `\|`)
 * Change a column, its order or its escaping → bump TABLE_FORMAT here and release a plugin version
 * whose parse.ts reads it; the plugin refuses a marker it does not know instead of misreading the rows.
 */

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BACKSLASH = String.fromCharCode(92);
const TABLE_FORMAT = 'plan-status-table v3';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const MODULES_DIR = join(ROOT, 'project-memory', 'modules');
const OUTPUT = join(ROOT, 'project-memory', 'project-memory-status.md');

const HEADER = /^> \*\*Status:\*\*\s*(.+?)\s*$/;
const DETAIL = /\*\*Detail:\*\*\s*(.+?)\s*(?: · |$)/;
const UPDATED = /\*\*Updated:\*\*\s*(\S+)/;
// Shown in the You now cell when a plan has a Resume line that neither regex below can read.
const RESUME_WARNING = '⚠ Resume line unparsed — write it as "You now — … · Next — …"';
const RESUME_NEXT = /^> \*\*Resume:\*\*.*?\bNext\s*—\s*(.+?)\s*$/;
const RESUME_YOU_NOW = /^> \*\*Resume:\*\*\s*You now\s*—\s*(.+?)\s*(?:·\s*Next\s*—.*)?$/;

function normalize(p) {
  return p.split(BACKSLASH).join('/');
}

function listDirs(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
}

function listPlans(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && /\.md$/i.test(e.name) && !e.name.startsWith('_'))
    .map((e) => e.name)
    .sort();
}

function readHeader(file) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/).slice(0, 10);
  let next = '';
  let youNow = '';
  let hasResume = false;
  for (const line of lines) {
    if (line.startsWith('> **Resume:**')) hasResume = true;
    const r = RESUME_NEXT.exec(line);
    if (r) next = r[1];
    const y = RESUME_YOU_NOW.exec(line);
    if (y) youNow = y[1];
  }
  for (const line of lines) {
    const m = HEADER.exec(line);
    if (!m) continue;
    const parts = m[1].split(' · ');
    const status = parts[0].trim();
    const detail = DETAIL.exec(m[1]);
    const updated = UPDATED.exec(m[1]);
    return {
      status,
      detail: detail ? detail[1] : '',
      youNow,
      next,
      resumeUnparsed: hasResume && !next && !youNow,
      updated: updated ? updated[1] : '',
    };
  }
  return null;
}

function cell(text) {
  return String(text).split('|').join(BACKSLASH + '|');
}

function collect() {
  const plans = [];
  for (const name of listDirs(MODULES_DIR)) {
    const plansDir = join(MODULES_DIR, name, 'plans');
    for (const file of listPlans(plansDir)) {
      const header = readHeader(join(plansDir, file));
      plans.push({
        module: name,
        file,
        link: `modules/${name}/plans/${file}`,
        status: header ? header.status : '⚠ no status header',
        detail: header ? header.detail : '',
        youNow: header ? (header.resumeUnparsed ? RESUME_WARNING : header.youNow) : '',
        next: header ? header.next : '',
        updated: header ? header.updated : '',
        done: header ? header.status === 'Done' : false,
      });
    }
  }
  return plans;
}

function livePlans(plans) {
  return plans
    .filter((p) => !p.done)
    .sort((a, b) => (a.updated || '0').localeCompare(b.updated || '0'));
}

function render(plans) {
  const live = livePlans(plans);

  const out = [
    '# Project memory status',
    '',
    '> Generated by `.claude/hooks/project-memory-status.mjs` from each module plan\'s',
    '> `> **Status:**` header — do not edit by hand. Lists every plan not `Done`; the plans are',
    '> the source of truth. Rebuilt on every Claude write to a plan; after editing a plan by hand,',
    '> run `node .claude/hooks/project-memory-status.mjs --regenerate`.',
    '',
    `## Live work — ${live.length} plan(s) not Done`,
    '',
    `<!-- ${TABLE_FORMAT} -->`,
    '',
  ];

  if (live.length === 0) {
    out.push('Nothing live. Every plan is `Done`, or no module has a plan yet.');
  } else {
    out.push('Oldest first — the most-forgotten plan floats to the top.', '');
    out.push('| Module | Plan | Status | Detail | You now | Next | Updated |', '|---|---|---|---|---|---|---|');
    for (const p of live) {
      out.push(`| ${cell(p.module)} | [${cell(p.file)}](${p.link}) | ${cell(p.status)} | ${cell(p.detail)} | ${cell(p.youNow)} | ${cell(p.next)} | ${p.updated} |`);
    }
  }

  out.push('');
  return out.join('\n');
}

function writeIfChanged(file, content) {
  const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
  if (current !== content) writeFileSync(file, content, 'utf8');
}

function regenerate() {
  const plans = collect();
  writeIfChanged(OUTPUT, render(plans));
}

// ---------- hook mode (PostToolUse / PostToolUseFailure, stdin) ----------

function touchesPlans(payload) {
  const tool = String(payload.tool_name || '');
  const ti = payload.tool_input || {};
  if (tool === 'Bash' || tool === 'PowerShell') {
    const cmd = normalize(String(ti.command || ''));
    return /project-memory\/modules|\/plans\//i.test(cmd);
  }
  const path = normalize(String(ti.file_path || ''));
  return /(^|\/)project-memory\/modules\/[^/]+\/plans\/[^/]+\.md$/i.test(path);
}

function hook() {
  let raw = '';
  try {
    raw = readFileSync(0, 'utf8');
  } catch {
    return;
  }
  if (!raw.trim()) return;
  if (touchesPlans(JSON.parse(raw))) regenerate();
}

// ---------- entry ----------

try {
  if (process.argv.includes('--regenerate')) regenerate();
  else hook();
} catch (err) {
  // Fail open, but say so - a silently stale view is worse than a loud one.
  console.error(`project-memory-status.mjs failed, status view not rebuilt: ${err && err.message}`);
}
process.exit(0);
