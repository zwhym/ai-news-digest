import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { AI_KEYWORDS, FEED_SOURCES } from "./config";
import { buildDigest } from "./fetch-news";
import { renderDigestPage } from "./render-page";

async function main(): Promise<void> {
  const digest = await buildDigest("AI 资讯日报", FEED_SOURCES, AI_KEYWORDS);
  const outputDir = join(process.cwd(), "output");

  mkdirSync(outputDir, { recursive: true });

  writeFileSync(
    join(outputDir, "news.json"),
    JSON.stringify(digest, null, 2),
    "utf8"
  );

  writeFileSync(
    join(outputDir, "index.html"),
    renderDigestPage(digest),
    "utf8"
  );

  // Prevent GitHub Pages from running Jekyll processing on the static output.
  writeFileSync(join(outputDir, ".nojekyll"), "", "utf8");

  console.log(`Generated digest page: ${join(outputDir, "index.html")}`);
  console.log(`Generated digest data: ${join(outputDir, "news.json")}`);
}

main().catch((error: unknown) => {
  console.error("Failed to generate daily digest.");
  console.error(error);
  process.exitCode = 1;
});
