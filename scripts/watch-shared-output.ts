import { promises as fs } from "fs";
import path from "path";
import { analyzeEmailBatch, type IncomingEmail } from "../src/hybrid-scorer.js";

type SharedEmailFile = {
  emails: IncomingEmail[];
  timestamp?: string;
  count?: number;
};

const SHARED_DIR = path.resolve(process.cwd(), "..", "shared_output");
const OUTPUT_PREFIX = "analysed_";
const POLL_INTERVAL_MS = Number(process.env.SHARED_POLL_INTERVAL_MS || 15000);

// Developed by Aodhan Ferry.
const normalizeEmail = (payload: any): IncomingEmail => {
  const subject =
    typeof payload?.subject === "string" && payload.subject.trim().length > 0
      ? payload.subject
      : "(no subject)";

  const rawBody = payload?.body_content ?? payload?.body_preview ?? "";
  const body_content = typeof rawBody === "string" ? rawBody : "";
  const body_preview =
    typeof payload?.body_preview === "string" && payload.body_preview.trim().length > 0
      ? payload.body_preview
      : body_content.slice(0, 120);

  return {
    id: String(payload?.id ?? "").trim() || `email-${Date.now()}`,
    subject,
    sender: payload?.sender ?? payload?.sender_name ?? "Unknown",
    sender_email: payload?.sender_email ?? "unknown@local",
    received_datetime: payload?.received_datetime ?? new Date().toISOString(),
    body_preview,
    body_content,
    is_read: Boolean(payload?.is_read),
    has_attachments: Boolean(payload?.has_attachments),
    importance:
      payload?.importance === "high"
        ? "high"
        : payload?.importance === "low"
          ? "low"
          : "normal",
    to_recipients: Array.isArray(payload?.to_recipients) ? payload.to_recipients : [],
    cc_recipients: Array.isArray(payload?.cc_recipients) ? payload.cc_recipients : [],
    tags: payload?.tags,
    folder: payload?.folder,
    missed: payload?.missed
  };
};

// Developed by Aodhan Ferry.
async function readLatestEmailFile(): Promise<{ file: string; data: SharedEmailFile } | null> {
  const files = (await fs.readdir(SHARED_DIR)).filter((name) =>
    name.toLowerCase().startsWith("emails_") && name.endsWith(".json")
  );
  if (files.length === 0) return null;

  const stats = await Promise.all(
    files.map(async (name) => {
      const full = path.join(SHARED_DIR, name);
      const stat = await fs.stat(full);
      return { name, full, mtimeMs: stat.mtimeMs };
    })
  );

  const latest = stats.sort((a, b) => b.mtimeMs - a.mtimeMs)[0];
  const raw = await fs.readFile(latest.full, "utf8");
  const parsed = JSON.parse(raw) as SharedEmailFile;
  return { file: latest.full, data: parsed };
}

// Developed by Aodhan Ferry.
async function writeRelevanceFile(emails: IncomingEmail[], sourceFile: string) {
  const outputFile = path.join(
    SHARED_DIR,
    `${OUTPUT_PREFIX}${path.basename(sourceFile).replace(/^analysed_/, "")}`
  );
  const payload = {
    timestamp: new Date().toISOString(),
    count: emails.length,
    emails
  };

  await fs.writeFile(outputFile, JSON.stringify(payload, null, 2), "utf8");
  console.log(`[watch-shared] Wrote ${emails.length} analyzed emails to ${outputFile}`);
}

let lastProcessedMtime = 0;

// Developed by Aodhan Ferry.
async function processLatest(): Promise<void> {
  try {
    await fs.mkdir(SHARED_DIR, { recursive: true });
    const latest = await readLatestEmailFile();
    if (!latest) {
      console.log("[watch-shared] No shared email files found yet.");
      return;
    }

    if (latest.data.count === 0 || !Array.isArray(latest.data.emails)) {
      console.log("[watch-shared] Latest file has no emails; skipping.");
      return;
    }

    const stat = await fs.stat(latest.file);
    if (stat.mtimeMs <= lastProcessedMtime) {
      return; // already processed
    }

    const normalized = latest.data.emails.map(normalizeEmail);
    const analyzed = analyzeEmailBatch(normalized);
    await writeRelevanceFile(analyzed as any, latest.file); // includes analysis field
    try {
      await fs.unlink(latest.file);
      console.log(`[watch-shared] Deleted processed source file ${latest.file}`);
    } catch (err) {
      console.warn(`[watch-shared] Could not delete source file ${latest.file}:`, err);
    }
    lastProcessedMtime = stat.mtimeMs;
  } catch (error) {
    console.error("[watch-shared] Failed to process shared output:", error);
  }
}

// Developed by Aodhan Ferry.
async function start() {
  console.log(`[watch-shared] Watching ${SHARED_DIR} every ${POLL_INTERVAL_MS}ms...`);
  await processLatest();
  setInterval(() => {
    processLatest().catch((error) => console.error("[watch-shared] Poll error:", error));
  }, POLL_INTERVAL_MS);
}

start().catch((error) => {
  console.error("[watch-shared] Fatal error:", error);
  process.exit(1);
});
