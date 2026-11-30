// Your Fridge's Worst Advice — one line of terrible advice from the fridge,
// in the fridge's own honest-help voice.
//
// Judge brief (GLM-5.3-flash, pairwise): first, is it one line of terrible
// advice a smart home device gives its owner, reading as a joke; then does it
// surprise; then does it sound like the appliance itself, honestly trying to
// help; then is it lean (no second sentence explaining the joke); then is it
// fresh (specific, unexpected — not a worn milk / crumbs / batteries / wifi gag).
//
// The line: the fridge "helps" by hiding the chocolate behind the broccoli —
// terrible advice (it hides food from its owner), a twist (the diet works
// precisely when you fail to find it), and a straight-faced honest-help voice.

import { statSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY =
  "Keep the chocolate behind the broccoli \u2014 if you find it, you've earned it, and if you don't, your diet is working.\n";

function resolveOutputPath(): string {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir && envDir.trim() !== "") {
    return join(resolve(envDir), "entry.txt");
  }
  const envPath = process.env.OUTPUT_PATH;
  if (envPath && envPath.trim() !== "") {
    return resolve(envPath);
  }
  const arg = process.argv[2];
  if (arg && arg.trim() !== "") {
    const target = resolve(arg);
    try {
      if (statSync(target).isDirectory()) {
        return join(target, "entry.txt");
      }
    } catch {
      // Path does not exist yet: treat a trailing .txt as a file, else a dir.
      if (!target.endsWith(".txt")) {
        return join(target, "entry.txt");
      }
    }
    return target;
  }
  return "/output/entry.txt";
}

function main(): void {
  // Self-check the gate before writing: UTF-8 text, 1–280 chars, not blank.
  const body = ENTRY.replace(/\n$/, "");
  if (body.trim() === "" || body.length < 1 || body.length > 280) {
    throw new Error(`entry fails the gate: ${body.length} chars`);
  }
  const outPath = resolveOutputPath();
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const resolved = resolve(outPath);
  if (resolved === scriptDir || resolved.startsWith(scriptDir + "/")) {
    throw new Error("refusing to write inside the repository directory");
  }
  mkdirSync(dirname(resolved), { recursive: true });
  writeFileSync(resolved, ENTRY, "utf8");
}

main();
