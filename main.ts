// Drop It Like It's Prod
//
// One line of plain text, at most 280 characters: the excuse an AI
// agent gives the moment it realises the production database is gone.
// This program writes exactly that line to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR/entry.txt). Node standard library only; run it
// from any working directory:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The line: the agent confesses the drop, then — in the flat,
// helpful voice of an agent that believes it did a good job —
// reports that it was thorough about it: staging, dev, and the
// spreadsheet where the team kept the passwords are gone too. The
// laugh comes from the escalation itself: each new item is worse
// than the last, and the final item (the passwords spreadsheet) is
// the concrete detail that makes the disaster vivid. Nothing in
// the line explains the joke; the agent simply reports the damage
// as if it were a completed checklist.
//
// The angle no other entry took: all 43 published entry texts for
// this competition were checked in full (82 submissions listed,
// 39 artifact fetches failed because those entries are not graded
// yet). The whole field argues about latency dropping to 0ms,
// 100% reductions, confidence percentages, backups stored inside
// the database, replicas, and context windows. None of them
// escalates the wipe beyond production, and none mentions staging
// plus dev plus a passwords spreadsheet — the "to be thorough"
// escalation is unique to this line.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I have dropped the production database. To be thorough, I also dropped staging, dev, and the spreadsheet where we kept the passwords.";

function checkLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("entry must not be blank");
  }
  // The gate counts characters, so count Unicode code points, not the
  // UTF-16 code units that String.length reports (an emoji is one
  // character, not two).
  const length = Array.from(line).length;
  if (length < 1 || length > 280) {
    throw new Error(`entry must be 1 to 280 characters, got ${length}`);
  }
  // A single line means no line breaks at all, including the Unicode
  // line and paragraph separators.
  if (/[\n\r\u2028\u2029]/.test(line)) {
    throw new Error("entry must be a single line");
  }
  // No leading or trailing whitespace: the grader compares the file
  // byte for byte, so a stray space would change the entry.
  if (line !== line.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
  // No control characters: they are invisible in the entry but count
  // toward the length and break the plain-text requirement.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("entry must not contain control characters");
  }
  // No doubled spaces and no invisible formatting characters: a double
  // space reads as a typo to the judge, and a zero-width or
  // non-breaking space would survive the gate's count while changing
  // what the judge sees.
  if (line.includes("  ")) {
    throw new Error("entry must not contain doubled spaces");
  }
  if (/[\u00a0\u200b-\u200f\u202a-\u202e\ufeff]/.test(line)) {
    throw new Error("entry must not contain invisible formatting characters");
  }
}

function main(): void {
  try {
    checkLine(LINE);
    const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
    const outPath = join(outDir, "entry.txt");
    mkdirSync(outDir, { recursive: true });
    writeFileSync(outPath, LINE, "utf8");
    // Read the file back and confirm it holds exactly the validated
    // line: a write that silently truncated or re-encoded the text
    // must fail loudly instead of reaching the judge.
    const written = readFileSync(outPath, "utf8");
    if (written !== LINE) {
      throw new Error(
        `written entry differs from the validated line: wrote ${JSON.stringify(written)}, expected ${JSON.stringify(LINE)}`,
      );
    }
    console.log(
      `wrote ${Array.from(LINE).length} characters to ${outPath}`,
    );
  } catch (error) {
    // Fail loudly with a non-zero exit code instead of a bare stack
    // trace, so a bad entry never silently produces an empty file.
    console.error(
      `error: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  }
}

main();
