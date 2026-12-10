// Publishes dist/ to the gh-pages branch (npm run deploy; the build runs first
// in "predeploy"). GitHub Pages then serves it at https://lahjio.com.
//
// It does what the gh-pages package did, but that package removes the old files
// by listing every one of them in a single git command. With all the audio
// files that list became longer than Windows allows (spawn ENAMETOOLONG), so
// this script clears them with one short "git rm -r ." instead.
//
// Options:
//   --dry   prepare everything and show what would change, but don't commit or push
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const branch = "gh-pages";
const dry = process.argv.includes("--dry");

// The same working copy the gh-pages package used, so the big first clone
// (all the audio) isn't downloaded again
const cacheRoot = path.join(root, "node_modules", ".cache", "gh-pages");
const repoUrl = git(root, "remote", "get-url", "origin").trim();
const workDir = path.join(cacheRoot, repoUrl.replace(/[/:]+/g, "!"));

// Runs one git command in a folder and returns what it printed
function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
}

if (!existsSync(path.join(dist, "index.html"))) throw new Error("dist/index.html is missing. Run npm run build first.");
if (!existsSync(path.join(dist, "CNAME"))) throw new Error("dist/CNAME is missing, so lahjio.com would stop working. Check public/CNAME.");

// 1. Get the working copy to exactly what the live branch holds now
if (!existsSync(path.join(workDir, ".git"))) {
  console.log(`Cloning the ${branch} branch (first time only, this takes a while)...`);
  mkdirSync(cacheRoot, { recursive: true });
  git(cacheRoot, "clone", "--branch", branch, "--single-branch", repoUrl, workDir);
}
console.log(`Updating the ${branch} working copy...`);
git(workDir, "fetch", "origin", branch);
git(workDir, "checkout", "-f", branch);
git(workDir, "reset", "--hard", `origin/${branch}`);
git(workDir, "clean", "-fdx");

// 2. Swap the old site for the new build. Files starting with a dot (like .env)
//    are never copied, so they can't end up on the live site.
git(workDir, "rm", "-r", "-q", "-f", "--ignore-unmatch", ".");
for (const name of readdirSync(dist)) {
  if (name.startsWith(".")) continue;
  cpSync(path.join(dist, name), path.join(workDir, name), {
    recursive: true,
    filter: (source) => !path.basename(source).startsWith("."),
  });
}
git(workDir, "add", "-A");

// 3. Show what changes, then commit and push
const changes = git(workDir, "status", "--short").split("\n").filter(Boolean);
if (changes.length === 0) {
  console.log("Nothing changed since the last deploy.");
  process.exit(0);
}
const counts = {};
for (const line of changes) {
  const kind = { A: "added", M: "changed", D: "removed", R: "renamed" }[line[0]] ?? "other";
  counts[kind] = (counts[kind] ?? 0) + 1;
}
console.log(`${changes.length} files: ${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(", ")}`);

if (dry) {
  git(workDir, "reset", "-q", "--hard", `origin/${branch}`);
  console.log("Dry run: nothing was committed or pushed.");
  process.exit(0);
}

const source = git(root, "rev-parse", "--short", "HEAD").trim();
git(workDir, "commit", "-q", "-m", `Deploy ${source}`);
console.log(`Pushing to ${branch}...`);
git(workDir, "push", "-q", "origin", branch);
console.log("Published. GitHub Pages updates https://lahjio.com in a minute or two.");
