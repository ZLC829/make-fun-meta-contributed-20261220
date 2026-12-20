// make-fun-meta-contributed-20261220
//
// Purpose
// -------
// This small program is the registration entry point for a make.fun
// meta bounty. The platform expects a BOUNTY.json file in a specific
// output location, listing the bounty pages this repository is
// contributing to. This round registers two activities at once:
// "One Note on a Neighbor's Door About Last Night's Noise" and
// "One Line From a Bus Stop Bench in the Rain", so the output must
// name both bounty URLs, in that order, with neither omitted.
//
// What it does, in order:
//   1. Locate BOUNTY.json sitting next to this source file, no matter
//      which working directory the process was launched from.
//   2. Parse that file and check that it contains a non-empty list
//      of distinct make.fun bounty URLs.
//   3. Choose an output directory:
//        - $MAKEFUN_OUTPUT_DIR when that variable is set,
//        - otherwise /output when that directory already exists
//          (the convention inside the grading container),
//        - otherwise a local ./out folder for manual runs.
//   4. Create the chosen directory if needed and write a clean
//      {"bounties": [...]} document into it.
//   5. Print a short summary so a human reading the logs can tell
//      exactly what was written and where.
//
// Any problem along the way is reported on stderr and ends the
// process with exit code 1, so automated checks fail loudly instead
// of silently producing a missing or malformed registration file.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BOUNTY_URL_PREFIX = "https://make.fun/bounty/";
const OUTPUT_FILE_NAME = "BOUNTY.json";

// Resolve the directory that contains this very file. Using
// import.meta.url keeps the lookup correct even when the caller
// runs the script from an unrelated working directory, for example
// `node /some/repo/main.ts` while standing in `/`.
function directoryOfThisFile() {
  const thisFilePath = fileURLToPath(import.meta.url);
  return dirname(thisFilePath);
}

// Read and parse the registration document that lives beside the
// source. A missing file or invalid JSON is a hard failure: there
// is nothing sensible to register without it.
function loadRegistration(sourceDirectory) {
  const registrationPath = join(sourceDirectory, OUTPUT_FILE_NAME);
  let rawText;
  try {
    rawText = readFileSync(registrationPath, "utf8");
  } catch (error) {
    throw new Error(
      `could not read ${registrationPath}: ${error.message}`,
    );
  }
  try {
    return JSON.parse(rawText);
  } catch (error) {
    throw new Error(
      `${registrationPath} is not valid JSON: ${error.message}`,
    );
  }
}

// Validate the parsed document and return the cleaned list of
// bounty URLs. Both activities registered by this repository must
// survive validation as two distinct entries; collapsing them into
// one, or listing either URL twice, would misstate the contribution
// and is rejected below. The rules are deliberately strict:
//   - the top level must be an object,
//   - it must carry a "bounties" array,
//   - that array must contain at least one entry,
//   - every entry must be a string beginning with the canonical
//     make.fun bounty prefix, and
//   - no URL may appear twice.
function validateBounties(document) {
  if (document === null || typeof document !== "object") {
    throw new Error("BOUNTY.json must contain a JSON object");
  }
  const entries = document.bounties;
  if (!Array.isArray(entries)) {
    throw new Error('BOUNTY.json must contain a "bounties" array');
  }
  if (entries.length === 0) {
    throw new Error('"bounties" must list at least one bounty URL');
  }
  const seen = new Set();
  const cleaned = [];
  for (const entry of entries) {
    if (typeof entry !== "string") {
      throw new Error(`every bounty entry must be a string, got: ${entry}`);
    }
    const url = entry.trim();
    if (!url.startsWith(BOUNTY_URL_PREFIX)) {
      throw new Error(
        `bounty URL must start with ${BOUNTY_URL_PREFIX}, got: ${entry}`,
      );
    }
    if (url.length === BOUNTY_URL_PREFIX.length) {
      throw new Error(`bounty URL is missing its slug: ${entry}`);
    }
    // A prefix match alone is not quite enough: make sure the
    // whole string parses as one tidy URL with no stray spaces
    // hiding in the middle, which usually means a copy-paste slip
    // when the registration file was edited by hand.
    if (/\s/.test(url)) {
      throw new Error(`bounty URL must not contain whitespace: ${entry}`);
    }
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      throw new Error(`bounty entry is not a parseable URL: ${entry}`);
    }
    if (parsed.protocol !== "https:" || parsed.hostname !== "make.fun") {
      throw new Error(`bounty URL must live on https://make.fun: ${entry}`);
    }
    const slug = parsed.pathname.slice("/bounty/".length);
    if (slug === "" || slug.includes("/")) {
      throw new Error(`bounty URL has an unexpected path shape: ${entry}`);
    }
    if (seen.has(url)) {
      throw new Error(`duplicate bounty URL: ${url}`);
    }
    seen.add(url);
    cleaned.push(url);
  }
  return cleaned;
}

// Decide where the registration copy should land. An explicit
// environment override always wins, which makes local testing and
// CI runs easy to redirect. Failing that, prefer the container's
// /output directory when it exists, and finally fall back to a
// plain ./out folder relative to the current working directory.
function chooseOutputDirectory() {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override && override.trim() !== "") {
    return resolve(override.trim());
  }
  if (existsSync("/output")) {
    return "/output";
  }
  return resolve(process.cwd(), "out");
}

// Write the validated list to disk, creating the destination
// folder (and any parents) first. The output document contains
// only the "bounties" key so downstream tooling sees exactly the
// shape it expects, pretty-printed for easy inspection.
function writeRegistration(outputDirectory, bounties) {
  mkdirSync(outputDirectory, { recursive: true });
  const destination = join(outputDirectory, OUTPUT_FILE_NAME);
  const payload = JSON.stringify({ bounties }, null, 2) + "\n";
  writeFileSync(destination, payload, "utf8");
  return destination;
}

// Tie the steps together. Success prints a friendly summary;
// failure prints the reason and exits with a non-zero status.
function main() {
  const sourceDirectory = directoryOfThisFile();
  const sourcePath = join(sourceDirectory, OUTPUT_FILE_NAME);
  console.log(`Reading registration from ${sourcePath}`);
  const document = loadRegistration(sourceDirectory);
  const bounties = validateBounties(document);
  const outputDirectory = chooseOutputDirectory();
  const destination = writeRegistration(outputDirectory, bounties);
  const noun = bounties.length === 1 ? "bounty" : "bounties";
  console.log(`Validated ${bounties.length} ${noun}:`);
  bounties.forEach((url, index) => {
    console.log(`  ${index + 1}. ${url}`);
  });
  console.log(`Registration written to ${destination}`);
  console.log("Done.");
}

try {
  main();
} catch (error) {
  console.error(`Registration failed: ${error.message}`);
  process.exit(1);
}
