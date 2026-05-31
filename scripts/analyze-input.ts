import fs from "fs";
import path from "path";
import { analyzeEmailBatch, getStats } from "../src/hybrid-scorer.js";

const inputPath = path.resolve(process.cwd(), "src", "input.json");

// Developed by Aodhan Ferry.
function main() {
  const raw = fs.readFileSync(inputPath, "utf8");
  const data = JSON.parse(raw);

  const analyzed = analyzeEmailBatch(data.emails ?? []);
  const stats = getStats(analyzed);

  const output = {
    timestamp: data.timestamp ?? new Date().toISOString(),
    count: analyzed.length,
    emails: analyzed,
    stats
  };

  fs.writeFileSync(inputPath, JSON.stringify(output, null, 2));
  console.log(`Updated ${inputPath} with analyzed output (${analyzed.length} emails).`);
}

main();
