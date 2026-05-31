import fs from "fs";
import path from "path";
import {
  analyzeEmail,
  submitFeedback,
  type IncomingEmail,
  type Decision,
  type AnalyzedEmail
} from "../src/hybrid-scorer.js";
import { POSITIVE_SAMPLE_EMAILS } from "./positive-samples.js";
import { NEGATIVE_SAMPLE_EMAILS } from "./negative-samples.js";

const feedbackDir = path.join(process.cwd(), "data", "feedback");

// Developed by Aodhan Ferry.
function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Developed by Aodhan Ferry.
function writeFeedbackFile(record: unknown, emailId: string) {
  const filename = `feedback_${emailId}.json`;
  const filepath = path.join(feedbackDir, filename);
  fs.writeFileSync(filepath, JSON.stringify(record, null, 2));
  console.log(`Saved ${filename}`);
}

// Developed by Aodhan Ferry.
function generateForEmail(email: IncomingEmail, actualDecision: Decision) {
  const analyzed = analyzeEmail(email);
  if (!analyzed.features) {
    console.warn(`Skipping ${email.id}: missing features`);
    return;
  }

  const actualCategory = actualDecision === "relevant" ? analyzed.analysis.category : "not_relevant";

  const feedback = submitFeedback(
    analyzed.id,
    analyzed.features,
    analyzed.analysis.decision,
    analyzed.analysis.category,
    actualDecision,
    actualCategory
  );

  writeFeedbackFile(feedback, email.id);
}

// Developed by Aodhan Ferry.
function main() {
  ensureDir(feedbackDir);

  POSITIVE_SAMPLE_EMAILS.forEach((email) =>
    generateForEmail(email as AnalyzedEmail, "relevant")
  );

  NEGATIVE_SAMPLE_EMAILS.forEach((email) =>
    generateForEmail(email as AnalyzedEmail, "not_relevant")
  );

  console.log(
    `Done. ${POSITIVE_SAMPLE_EMAILS.length + NEGATIVE_SAMPLE_EMAILS.length} feedback files written to ${feedbackDir}`
  );
}

main();
