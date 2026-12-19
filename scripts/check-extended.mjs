import { readFileSync } from "node:fs";
import { join } from "node:path";
import { collectExtendedSources } from "./generate-extended-sources.mjs";
import { planExtendedCatalog } from "./extended-catalog.mjs";

const argv = process.argv.slice(2);
const target = argv.length === 0 ? 1000 : argv.length === 2 && argv[0] === "--target" ? Number(argv[1]) : NaN;
if (!Number.isSafeInteger(target) || target < 1) {
  console.error("Usage: node scripts/check-extended.mjs [--target 1000]");
  process.exit(1);
}

const root = process.cwd();
const catalog = planExtendedCatalog(collectExtendedSources(root), root);
for (const [filename, expected] of catalog.generated) {
  if (readFileSync(join(root, filename), "utf8") !== expected) {
    throw new Error(`${filename} is stale. Run npm run sources:extended and commit the regenerated outputs.`);
  }
}

for (const chapter of catalog.chapterCounts) {
  console.log(`${chapter.title}: ${chapter.count} specimens in ${chapter.families} families`);
}
console.log(`Total: ${catalog.count} / ${target} across ${catalog.ordered.size} families`);
if (catalog.count !== target) {
  console.error(`Expected exactly ${target} registered, uniquely named live specimens; found ${catalog.count}.`);
  process.exitCode = 1;
} else {
  console.log("EXTENDED LIBRARY OK");
}
