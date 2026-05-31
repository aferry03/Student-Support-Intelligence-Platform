import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import {
  analyzeEmail,
  analyzeEmailBatch,
  exportWeights,
  extractFeatures,
  getStats,
  loadWeights,
  scoreMessage,
  submitFeedback,
  type AnalyzedEmail,
  type IncomingEmail
} from "../src/hybrid-scorer.js";

// Developed by Aodhan Ferry.
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));
const defaultWeights = clone(exportWeights());

// Developed by Aodhan Ferry.
const makeEmail = (overrides: Partial<IncomingEmail> = {}): IncomingEmail => ({
  id: "email-default",
  subject: "General inquiry",
  sender: "Student Example",
  sender_email: "info@example.com",
  received_datetime: new Date("2024-01-10T12:00:00Z").toISOString(),
  body_preview: "Preview",
  body_content: "Hello there.",
  is_read: false,
  has_attachments: false,
  importance: "normal",
  to_recipients: ["advisor@qub.ac.uk"],
  cc_recipients: [],
  ...overrides
});

describe("Hybrid scorer", () => {
  beforeEach(() => {
    loadWeights(clone(defaultWeights));
  });

  it("extracts wellbeing, urgency, and context signals", () => {
    const email = makeEmail({
      id: "wellbeing-1",
      subject: "Urgent wellbeing support needed",
      sender_email: "s1234@qub.ac.uk",
      received_datetime: "2024-01-01T23:15:00Z",
      body_content:
        "I feel stressed and overwhelmed about coursework. Student ID: 12345678. Can we meet Monday? Please help urgently!",
      importance: "high",
      to_recipients: ["pastoral-support@qub.ac.uk"]
    });

    const features = extractFeatures(email);

    assert.equal(features.keyword_wellbeing, 5);
    assert.equal(features.keyword_progress, 1);
    assert.equal(features.keyword_other, 1);
    assert.equal(features.urgent_words, 1);
    assert.equal(features.negative_words, 2);
    assert.equal(features.has_student_id, 1);
    assert.equal(features.student_present, 1);
    assert.equal(features.pastoral_recipient, 1);
    assert.equal(features.late_night, 1);
    assert.equal(features.has_time_ref, 1);
    assert.equal(features.high_importance, 1);
  });

  it("returns a high-confidence wellbeing decision", () => {
    const email = makeEmail({
      id: "wellbeing-2",
      subject: "Need wellbeing support urgently",
      sender_email: "s4321@qub.ac.uk",
      received_datetime: "2024-02-01T22:10:00Z",
      body_content:
        "I am overwhelmed and stressed about my mental health and need wellbeing support as soon as possible.",
      importance: "high",
      to_recipients: ["pastoral@qub.ac.uk"]
    });

    const analyzed = analyzeEmail(email);

    assert.equal(analyzed.analysis.category, "wellbeing");
    assert.equal(analyzed.analysis.decision, "relevant");
    assert.equal(analyzed.analysis.autoApprove, true);
    assert.equal(analyzed.analysis.needsReview, false);
    assert.ok(analyzed.analysis.confidence >= 0.85);
    assert.ok(analyzed.analysis.rationale.length > 0);
  });

  it("labels neutral operational emails as not relevant", () => {
    const email = makeEmail({
      id: "neutral-1",
      subject: "Weekly cafeteria menu",
      sender: "Campus Admin",
      sender_email: "newsletter@qub.ac.uk",
      body_content: "Menu attached for staff.",
      importance: "low",
      to_recipients: ["staff-list@qub.ac.uk"]
    });

    const analyzed = analyzeEmail(email);

    assert.equal(analyzed.analysis.category, "not_relevant");
    assert.equal(analyzed.analysis.decision, "not_relevant");
    assert.equal(analyzed.analysis.autoApprove, false);
    assert.equal(analyzed.analysis.needsReview, false);
    assert.equal(analyzed.analysis.rationale.length, 0);
  });

  it("summarizes batch analysis accurately", () => {
    const relevantEmail = makeEmail({
      id: "relevant-1",
      subject: "Urgent wellbeing support",
      sender_email: "s9876@qub.ac.uk",
      received_datetime: "2024-03-02T23:59:00Z",
      body_content: "I am overwhelmed and need wellbeing support immediately.",
      importance: "high",
      to_recipients: ["pastoral-support@qub.ac.uk"]
    });

    const borderlineEmail = makeEmail({
      id: "borderline-1",
      subject: "General question",
      sender_email: "external@example.com",
      body_content: "Hello, I have a question about the grading rubric."
    });

    const notRelevantEmail = makeEmail({
      id: "irrelevant-1",
      subject: "Lunch menu attached",
      sender: "Admin",
      sender_email: "admin@qub.ac.uk",
      body_content: "Please find the lunch menu attached for this week.",
      importance: "low",
      to_recipients: ["staff@qub.ac.uk"]
    });

    const analyzed = analyzeEmailBatch([relevantEmail, borderlineEmail, notRelevantEmail]);
    const stats = getStats(analyzed);

    assert.equal(analyzed.length, 3);
    assert.equal(stats.total, 3);
    assert.equal(stats.relevant, 1);
    assert.equal(stats.notRelevant, 2);
    assert.equal(stats.needsReview, 0);
    assert.equal(stats.autoApproved, 1);
    assert.equal(stats.byCategory.wellbeing, 1);
  });

  it("normalizes message signals before scoring", () => {
    const messageSignal = {
      messageId: "msg-123",
      text: "You missed labs in weeks 3 and 4.",
      author: { displayName: "Course Tutor", upn: "tutor@qub.ac.uk" },
      participants: [{ displayName: "Jamie O'Neill", upn: "s4037@qub.ac.uk" }],
      metadata: { hasAttachments: true, importance: "high" as const },
      timestamp: "2024-01-05T08:00:00Z"
    };

    const analyzed = scoreMessage(messageSignal);

    assert.equal(analyzed.id, "msg-123");
    assert.equal(analyzed.subject, messageSignal.text);
    assert.equal(analyzed.sender_email, "tutor@qub.ac.uk");
    assert.deepEqual(analyzed.to_recipients, ["s4037@qub.ac.uk"]);
    assert.equal(analyzed.has_attachments, true);
    assert.equal(analyzed.importance, "high");
    assert.equal(analyzed.analysis.category, "attendance");
    assert.equal(analyzed.analysis.decision, "relevant");
    assert.equal(analyzed.analysis.autoApprove, false);
    assert.equal(analyzed.analysis.needsReview, true);
  });

  it("creates feedback-ready stubs for Teams messages", () => {
    const longText =
      "Reminder: you missed seminars this Monday and Tuesday. Please confirm attendance next week and we will arrange a catch up.";
    const messageSignal = {
      messageId: "teams-42",
      text: longText,
      participants: [{ upn: "s2048@qub.ac.uk" }],
      author: { displayName: "Advisor", upn: "advisor@qub.ac.uk" },
      timestamp: "2024-04-04T07:30:00Z",
      metadata: { importance: "high" as const }
    };

    const analyzed = scoreMessage(messageSignal);

    // Uses messageId for linkability
    assert.equal(analyzed.id, "teams-42");
    // Subject is derived from text (truncated)
    assert.equal(analyzed.subject, longText.slice(0, 80));
    // Body preview is capped at 120 chars
    assert.ok(analyzed.body_preview.length <= 120);
    // Participants mapped to recipients for feedback buttons
    assert.deepEqual(analyzed.to_recipients, ["s2048@qub.ac.uk"]);
    // Signals are extracted so feedback stubs carry useful features
    assert.ok((analyzed.features as any).keyword_attendance >= 1);
    assert.equal(analyzed.analysis.category, "attendance");
    assert.equal(analyzed.analysis.decision, "relevant");
  });

  it("applies feedback to adjust model weights", () => {
    const email = makeEmail({
      id: "feedback-1",
      subject: "Assignment extension request",
      sender_email: "s7777@qub.ac.uk",
      body_content: "I need an extension on the coursework deadline.",
      importance: "normal"
    });

    const analyzed = analyzeEmail(email);
    const weightsBefore = clone(exportWeights());

    submitFeedback(
      analyzed.id,
      analyzed.features as Required<AnalyzedEmail>["features"],
      analyzed.analysis.decision,
      analyzed.analysis.category,
      "relevant",
      "progress"
    );

    const weightsAfter = exportWeights();

    assert.notEqual(
      weightsAfter.weights.keyword_progress,
      weightsBefore.weights.keyword_progress
    );
    assert.notEqual(weightsAfter.lastTrained, weightsBefore.lastTrained);
  });
});
