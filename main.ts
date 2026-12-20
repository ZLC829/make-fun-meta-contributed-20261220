// make.fun contribution meta entry (bounty-contributed-daily-20261220-0800)
// Validates the bounty list in BOUNTY.json beside this file — resolved via
// import.meta.url, never relative to the current working directory — and
// writes the manifest to the output directory expected by the leaderboard.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "BOUNTY.json");

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

let parsed;
try {
  parsed = JSON.parse(readFileSync(sourcePath, "utf8"));
} catch (error) {
  fail(`could not read or parse ${sourcePath}: ${error.message}`);
}

if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
  fail("BOUNTY.json must contain a JSON object");
}

const bounties = parsed.bounties;
if (!Array.isArray(bounties) || bounties.length === 0) {
  fail("BOUNTY.json must list at least one bounty URL");
}

const seen = new Set();
for (const entry of bounties) {
  if (typeof entry !== "string" || entry.trim() !== entry || entry === "") {
    fail(`bounty entry must be a non-empty string: ${JSON.stringify(entry)}`);
  }
  let url;
  try {
    url = new URL(entry);
  } catch {
    fail(`bounty entry is not a valid URL: ${entry}`);
  }
  if (url.protocol !== "https:" || url.hostname !== "make.fun") {
    fail(`bounty URL must be on https://make.fun: ${entry}`);
  }
  if (
    !url.pathname.startsWith("/bounty/") ||
    url.pathname.length <= "/bounty/".length
  ) {
    fail(`bounty URL must name a bounty slug: ${entry}`);
  }
  if (seen.has(entry)) {
    fail(`duplicate bounty URL: ${entry}`);
  }
  seen.add(entry);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? process.env.MAKEFUN_OUTPUT_DIR
  : existsSync("/output")
    ? "/output"
    : join(here, "out");

mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "BOUNTY.json");
writeFileSync(outputPath, JSON.stringify({ bounties }, null, 2) + "\n", "utf8");

console.log(`OK: wrote ${bounties.length} bounty URL(s) to ${outputPath}`);
for (const entry of bounties) {
  console.log(`- ${entry}`);
}
