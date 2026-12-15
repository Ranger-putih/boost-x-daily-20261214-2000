// Entry program for boost-x-daily-20261214-2000.
// Reads POSTS.json beside this file, checks the list shape, and writes a
// normalised copy into the output directory. Standard library only.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

type PostsFile = { posts: string[] };

function parsePosts(raw: string): string[] {
  const data = JSON.parse(raw) as PostsFile;
  if (!Array.isArray(data.posts)) throw new Error("POSTS.json: posts must be a list");
  return data.posts;
}

function validate(posts: string[]): void {
  if (posts.length < 1 || posts.length > 4) {
    throw new Error("POSTS.json: name between 1 and 4 posts");
  }
  const seen = new Set<string>();
  let handle: string | null = null;
  for (const url of posts) {
    const m = /^https:\/\/(?:www\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/.exec(url);
    if (!m) throw new Error(`POSTS.json: not an X post address: ${url}`);
    if (handle === null) handle = m[1].toLowerCase();
    if (m[1].toLowerCase() !== handle) throw new Error("POSTS.json: posts span two accounts");
    if (seen.has(m[2])) throw new Error(`POSTS.json: duplicate post ${m[2]}`);
    seen.add(m[2]);
  }
}

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const posts = parsePosts(raw);
validate(posts);
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`wrote ${posts.length} post address(es)`);
