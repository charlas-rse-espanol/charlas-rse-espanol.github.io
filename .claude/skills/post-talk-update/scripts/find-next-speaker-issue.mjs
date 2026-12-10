#!/usr/bin/env node
/**
 * Find the planning issue(s) for the next talk after a given date.
 *
 *   node .claude/skills/post-talk-update/scripts/find-next-speaker-issue.mjs YYYY-MM-DD
 *
 * Planning issues in charlas-rse-espanol/charlas-automation that have a date
 * are titled `<Mes> <AAAA>: <Nombre> (<afiliación/tema>)`. This picks the
 * earliest month strictly after the given date's month and prints, as JSON,
 * every open issue for that month with its body and comments:
 *
 *   { "month": "2027-01", "issues": [{ number, title, url, body, comments }] }
 *
 * `month` is null and `issues` empty when nothing matches. More than one issue
 * means the month is ambiguous (e.g. a "pendiente de confirmar" duplicate).
 * Exits 1 if the argument is invalid or `gh` fails.
 */
import { execFileSync } from "node:child_process";

const REPO = "charlas-rse-espanol/charlas-automation";

const MONTHS = {
  enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7,
  agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
};

const die = (message) => {
  console.error(`✗ ${message}`);
  process.exit(1);
};

const gh = (...args) => {
  try {
    return JSON.parse(execFileSync("gh", args, { encoding: "utf8" }));
  } catch (error) {
    die(`gh ${args.slice(0, 2).join(" ")} failed: ${error.message}`);
  }
};

const after = process.argv[2];
if (!/^\d{4}-\d{2}-\d{2}$/.test(after ?? "")) {
  die("Usage: find-next-speaker-issue.mjs YYYY-MM-DD (the archived session's date)");
}
const afterMonth = after.slice(0, 7); // "YYYY-MM" compares correctly as a string

// "Enero 2027: Sergio ..." -> "2027-01"
const monthOf = (title) => {
  const match = title.match(/^\s*([A-Za-zÁÉÍÓÚáéíóú]+)\s+(\d{4})\s*:/);
  const month = match && MONTHS[match[1].toLowerCase()];
  return month ? `${match[2]}-${String(month).padStart(2, "0")}` : null;
};

const candidates = gh(
  "issue", "list", "-R", REPO, "--state", "open", "--limit", "200",
  "--json", "number,title,url",
)
  .map((issue) => ({ ...issue, month: monthOf(issue.title) }))
  .filter((issue) => issue.month && issue.month > afterMonth);

if (candidates.length === 0) {
  console.log(JSON.stringify({ month: null, issues: [] }, null, 2));
  process.exit(0);
}

const month = candidates.map((issue) => issue.month).sort()[0];

const issues = candidates
  .filter((issue) => issue.month === month)
  .map(({ number }) => {
    const issue = gh(
      "issue", "view", String(number), "-R", REPO,
      "--json", "number,title,url,body,comments",
    );
    return {
      ...issue,
      comments: issue.comments.map((comment) => ({
        author: comment.author?.login,
        createdAt: comment.createdAt,
        body: comment.body,
      })),
    };
  });

console.log(JSON.stringify({ month, issues }, null, 2));
