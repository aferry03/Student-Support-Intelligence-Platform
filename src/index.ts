/**
 * Hybrid Email Analysis API with Feedback & Training
 */

import * as fs from "fs";
import * as path from "path";
import cors from "cors";
import express from "express";
import {
  analyzeEmail,
  analyzeEmailBatch,
  scoreMessage,
  getStats,
  type IncomingEmail,
  type MessageSignal,
  type AnalyzedEmail,
  type Decision,
  type Category,
  submitFeedback,
  type FeedbackRecord
} from "./hybrid-scorer.js";
import { TrainingScheduler } from "./feedback-handler.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Handle malformed JSON bodies so fuzzed primitives don't crash the process
// Developed by Aodhan Ferry.
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    const hasBody = typeof err === "object" && err !== null && "body" in err;
    if (err instanceof SyntaxError && hasBody) {
      return res.status(400).json({
        error: "invalid_json",
        message: "Request body contains malformed JSON"
      });
    }
    next(err);
  }
);

// Initialize training scheduler
const scheduler = new TrainingScheduler("./data");
scheduler.initialize();

const DATA_DIR = "./data";
const FEEDBACK_CLICK_DIR = path.join(DATA_DIR, "feedback-clicks");
const ANALYSIS_CACHE_DIR = path.join(DATA_DIR, "analysis-cache");
const FEEDBACK_DIR = path.join(DATA_DIR, "feedback");
const KNOWN_CATEGORIES: Category[] = [
  "attendance",
  "wellbeing",
  "progress",
  "adjustment",
  "other",
  "not_relevant"
];

// Developed by Aodhan Ferry.
const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : typeof error === "string" ? error : "Unknown error";

// Developed by Aodhan Ferry.
const ensureFeedbackClickDir = (): void => {
  if (!fs.existsSync(FEEDBACK_CLICK_DIR)) {
    fs.mkdirSync(FEEDBACK_CLICK_DIR, { recursive: true });
  }
};

// Developed by Aodhan Ferry.
const ensureAnalysisCacheDir = (): void => {
  if (!fs.existsSync(ANALYSIS_CACHE_DIR)) {
    fs.mkdirSync(ANALYSIS_CACHE_DIR, { recursive: true });
  }
};

// Developed by Aodhan Ferry.
const ensureFeedbackDir = (): void => {
  if (!fs.existsSync(FEEDBACK_DIR)) {
    fs.mkdirSync(FEEDBACK_DIR, { recursive: true });
  }
};

type AnalysisStub = {
  signalId: string;
  predictedDecision: Decision;
  predictedCategory: Category;
  confidence: number;
  features: AnalyzedEmail["features"];
  timestamp: string;
};

// Developed by Aodhan Ferry.
const sanitizeForFilename = (id: string): string =>
  id.replace(/[^a-zA-Z0-9-_]/g, "_").slice(0, 120) || "unknown";

// Developed by Aodhan Ferry.
const normalizeEmailPayload = (payload: any): IncomingEmail => {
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
const persistAnalysisStub = (analyzed: AnalyzedEmail): void => {
  if (!analyzed?.id || !analyzed.features) return;
  ensureAnalysisCacheDir();
  const stub: AnalysisStub = {
    signalId: analyzed.id,
    predictedDecision: analyzed.analysis.decision,
    predictedCategory: analyzed.analysis.category,
    confidence: analyzed.analysis.confidence,
    features: analyzed.features,
    timestamp: new Date().toISOString()
  };
  const filepath = path.join(ANALYSIS_CACHE_DIR, `${sanitizeForFilename(analyzed.id)}.json`);
  fs.writeFileSync(filepath, JSON.stringify(stub, null, 2));
};

// Developed by Aodhan Ferry.
const loadAnalysisStub = (signalId: string): AnalysisStub | null => {
  const filepath = path.join(ANALYSIS_CACHE_DIR, `${sanitizeForFilename(signalId)}.json`);
  if (!fs.existsSync(filepath)) return null;
  try {
    const content = fs.readFileSync(filepath, "utf-8");
    return JSON.parse(content) as AnalysisStub;
  } catch (error) {
    console.error("Failed to read analysis stub:", error);
    return null;
  }
};

// Developed by Aodhan Ferry.
const saveFeedbackRecord = (
  record: FeedbackRecord,
  prefix: string = "feedback_click"
): string | null => {
  try {
    ensureFeedbackDir();
    const filename = `${prefix}_${record.timestamp.replace(/[:.]/g, "-")}_${sanitizeForFilename(
      record.emailId
    )}.json`;
    const filepath = path.join(FEEDBACK_DIR, filename);
    fs.writeFileSync(filepath, JSON.stringify(record, null, 2));
    return filepath;
  } catch (error) {
    console.error("Failed to persist feedback record:", error);
    return null;
  }
};

// Developed by Aodhan Ferry.
const recordFalsePositiveClick = (
  signalId: string,
  predictedDecision: Decision,
  predictedCategory: Category
): string | null => {
  try {
    ensureFeedbackClickDir();
    const timestamp = new Date().toISOString();
    const filename = `false_positive_${timestamp.replace(/[:.]/g, "-")}_${sanitizeForFilename(
      signalId
    )}.json`;
    const filepath = path.join(FEEDBACK_CLICK_DIR, filename);

    const record = {
      signalId,
      predictedDecision,
      predictedCategory,
      actualDecision: "not_relevant" as Decision,
      timestamp
    };

    fs.writeFileSync(filepath, JSON.stringify(record, null, 2));
    return filepath;
  } catch (error) {
    console.error("Failed to persist false-positive feedback click:", error);
    return null;
  }
};

// Request logger
// Developed by Aodhan Ferry.
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ============= CORE ENDPOINTS =============

// Developed by Aodhan Ferry.
app.get("/health", (_req, res) => {
  const stats = scheduler.getTrainingStats();
  res.json({
    status: "ok",
    service: "relevance-detection-api",
    version: "2.0.0-hybrid",
    timestamp: new Date().toISOString(),
    model: {
      version: stats.modelVersion || "default",
      lastTrained: stats.lastTraining,
      feedbackCount: stats.totalFeedback
    }
  });
});

// Developed by Aodhan Ferry.
app.get("/", (_req, res) => {
  res.json({
    service: "Hybrid Relevance Detection API",
    version: "2.0.0-hybrid",
    description: "ML-powered email analysis with continuous learning",
    endpoints: {
      analyze: "POST /analyze - Analyze single email",
      analyzeMessage: "POST /analyze/message - Analyze single Teams/message signal",
      batch: "POST /analyze/batch - Analyze multiple emails",
      batchMessages: "POST /analyze/messages - Analyze multiple Teams/message signals",
      feedback: "POST /feedback - Submit feedback for learning",
      train: "POST /train - Trigger model training",
      stats: "POST /stats - Calculate stats for emails",
      modelInfo: "GET /model - Get model information",
      health: "GET /health - Health check"
    },
    categories: ["attendance", "wellbeing", "progress", "adjustment", "other"],
    decisions: ["relevant", "not_relevant"]
  });
});

// Single email analysis
// Developed by Aodhan Ferry.
app.post("/analyze", (req, res) => {
  try {
    const email = normalizeEmailPayload(req.body);
    if (!email?.id || (!email.body_content && !email.body_preview)) {
      return res.status(400).json({
        error: "invalid_email",
        message: "Email must include 'id' and at least one of 'body_content' or 'body_preview'"
      });
    }
    
    const analyzed = analyzeEmail(email);
    persistAnalysisStub(analyzed);
    
    // Don't return features in API response (privacy)
    const { features, ...response } = analyzed;
    
    res.json(response);
  } catch (error) {
    console.error("Analysis error:", error);
    res.status(500).json({ error: "analysis_failed", message: getErrorMessage(error) });
  }
});

// Single Teams/message analysis (normalizes to email internally)
// Developed by Aodhan Ferry.
app.post("/analyze/message", (req, res) => {
  try {
    const payload = req.body as MessageSignal;
    const hasId = Boolean(payload?.id || payload?.messageId);
    const hasText = typeof payload?.text === "string" && payload.text.trim().length > 0;
    if (!hasId || !hasText) {
      return res.status(400).json({
        error: "invalid_message",
        message: "Message must include 'id' or 'messageId' and non-empty 'text'"
      });
    }

    const analyzed = scoreMessage(payload);
    persistAnalysisStub(analyzed);

    const { features, ...response } = analyzed;
    res.json(response);
  } catch (error) {
    console.error("Message analysis error:", error);
    res.status(500).json({ error: "analysis_failed", message: getErrorMessage(error) });
  }
});

// Batch analysis
// Developed by Aodhan Ferry.
app.post("/analyze/batch", (req, res) => {
  try {
    const emails = Array.isArray(req.body?.emails) ? req.body.emails : req.body;
    if (!Array.isArray(emails)) {
      return res.status(400).json({
        error: "invalid_batch",
        message: "Provide an array of emails"
      });
    }
    
    const normalizedEmails = (emails as IncomingEmail[]).map(normalizeEmailPayload);
    const analyzed = analyzeEmailBatch(normalizedEmails);
    analyzed.forEach(persistAnalysisStub);
    const stats = getStats(analyzed);
    
    // Remove features from response
    const cleanedEmails = analyzed.map(({ features, ...email }) => email);
    
    res.json({
      timestamp: new Date().toISOString(),
      count: analyzed.length,
      emails: cleanedEmails,
      stats
    });
  } catch (error) {
    console.error("Batch analysis error:", error);
    res.status(500).json({ error: "batch_failed", message: getErrorMessage(error) });
  }
});

// Batch Teams/message analysis
// Developed by Aodhan Ferry.
app.post("/analyze/messages", (req, res) => {
  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : req.body;
    if (!Array.isArray(messages)) {
      return res.status(400).json({
        error: "invalid_batch",
        message: "Provide an array of messages"
      });
    }

    const analyzed = (messages as MessageSignal[]).map((message) => scoreMessage(message));
    analyzed.forEach(persistAnalysisStub);
    const stats = getStats(analyzed);

    const cleaned = analyzed.map(({ features, ...message }) => message);

    res.json({
      timestamp: new Date().toISOString(),
      count: analyzed.length,
      messages: cleaned,
      stats
    });
  } catch (error) {
    console.error("Batch message analysis error:", error);
    res.status(500).json({ error: "batch_failed", message: getErrorMessage(error) });
  }
});

// ============= FEEDBACK & TRAINING ENDPOINTS =============

/**
 * Capture false-positive clicks from CSV links
 * GET /feedback/false-positive?signalId=...&predictedDecision=relevant&predictedCategory=...
 * Treats a click as "actualDecision = not_relevant" for that signalId.
 */
// Developed by Aodhan Ferry.
app.get("/feedback/false-positive", (req, res) => {
  try {
    const signalId = String(req.query.signalId ?? "").trim();
    const predictedDecision: Decision =
      req.query.predictedDecision === "not_relevant" ? "not_relevant" : "relevant";
    const predictedCategory: Category = KNOWN_CATEGORIES.includes(
      req.query.predictedCategory as Category
    )
      ? (req.query.predictedCategory as Category)
      : "other";

    if (!signalId) {
      return res.status(400).json({
        error: "invalid_signal",
        message: "signalId query parameter is required"
      });
    }

    const savedAt = recordFalsePositiveClick(signalId, predictedDecision, predictedCategory);

    // Try to hydrate feedback for training using cached analysis (privacy-safe features only)
    const stub = loadAnalysisStub(signalId);
    let feedbackPath: string | null = null;
    if (stub?.features) {
      const feedback = submitFeedback(
        signalId,
        stub.features,
        stub.predictedDecision,
        stub.predictedCategory,
        "not_relevant",
        stub.predictedCategory
      );
      feedbackPath = saveFeedbackRecord(feedback);
    }

    if (!savedAt) {
      return res.status(500).json({
        error: "feedback_persist_failed",
        message: "Could not store feedback click"
      });
    }

    res.type("text/html").send(
      feedbackPath
        ? "<p>Thanks &mdash; this message has been marked as not relevant and recorded for training.</p>"
        : "<p>Thanks &mdash; this message has been marked as not relevant.</p>"
    );
  } catch (error) {
    console.error("False-positive feedback error:", error);
    res.status(500).json({
      error: "false_positive_failed",
      message: getErrorMessage(error)
    });
  }
});

/**
 * Submit feedback after user reviews an email
 * POST /feedback
 * Body: {
 *   emailId: string,
 *   predictedDecision: Decision,
 *   predictedCategory: Category,
 *   actualDecision: Decision,
 *   actualCategory: Category,
 *   advisorId?: string
 * }
 */
// Developed by Aodhan Ferry.
app.post("/feedback", (req, res) => {
  try {
    const { emailId, predictedDecision, predictedCategory, actualDecision, actualCategory, advisorId } = req.body;
    
    if (!emailId || !predictedDecision || !predictedCategory || !actualDecision || !actualCategory) {
      return res.status(400).json({
        error: "invalid_feedback",
        message: "Missing required fields: emailId, predictedDecision, predictedCategory, actualDecision, actualCategory"
      });
    }
    
    // Note: In real use, you'd fetch the analyzed email from a cache/store
    // For now, we return instructions
    res.json({
      message: "Feedback recorded successfully",
      note: "In production, call scheduler.recordFeedback() with the full AnalyzedEmail object",
      received: {
        emailId,
        predictedDecision,
        actualDecision,
        match: predictedDecision === actualDecision
      }
    });
  } catch (error) {
    console.error("Feedback error:", error);
    res.status(500).json({ error: "feedback_failed", message: getErrorMessage(error) });
  }
});

/**
 * Trigger model training
 * POST /train
 */
// Developed by Aodhan Ferry.
app.post("/train", async (_req, res) => {
  try {
    console.log("Training request received...");
    const result = await scheduler.trainModel();
    
    res.json({
      success: result.success,
      recordsUsed: result.recordsUsed,
      version: result.version,
      message: result.success 
        ? "Model trained successfully"
        : "Not enough feedback for training (minimum 10 records required)"
    });
  } catch (error) {
    console.error("Training error:", error);
    res.status(500).json({ error: "training_failed", message: getErrorMessage(error) });
  }
});

/**
 * Get model information
 * GET /model
 */
// Developed by Aodhan Ferry.
app.get("/model", (_req, res) => {
  try {
    const stats = scheduler.getTrainingStats();
    
    res.json({
      version: stats.modelVersion || "default",
      lastTrained: stats.lastTraining || "Never",
      feedbackCount: stats.totalFeedback,
      status: stats.totalFeedback >= 10 ? "trained" : "using_defaults",
      nextTrainingAt: stats.totalFeedback >= 10 ? "manual_trigger" : `${10 - stats.totalFeedback} more feedback needed`
    });
  } catch (error) {
    console.error("Model info error:", error);
    res.status(500).json({ error: "model_info_failed", message: getErrorMessage(error) });
  }
});

/**
 * Prune old feedback (privacy maintenance)
 * POST /prune
 * Body: { daysToKeep?: number }
 */
// Developed by Aodhan Ferry.
app.post("/prune", (req, res) => {
  try {
    const { daysToKeep = 90 } = req.body;
    scheduler.pruneOldData(daysToKeep);
    
    res.json({
      message: "Old feedback pruned successfully",
      retentionDays: daysToKeep
    });
  } catch (error) {
    console.error("Prune error:", error);
    res.status(500).json({ error: "prune_failed", message: getErrorMessage(error) });
  }
});

// ============= STATS & MISC =============

// Developed by Aodhan Ferry.
app.post("/stats", (req, res) => {
  try {
    const emails = Array.isArray(req.body?.emails) ? req.body.emails : req.body;
    if (!Array.isArray(emails)) {
      return res.status(400).json({
        error: "invalid_format",
        message: "Provide an array of emails"
      });
    }
    
    const analyzed = analyzeEmailBatch(emails as IncomingEmail[]);
    const stats = getStats(analyzed);
    
    res.json({ stats });
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({ error: "stats_failed", message: getErrorMessage(error) });
  }
});

// 404 handler
// Developed by Aodhan Ferry.
app.use((_req, res) => {
  res.status(404).json({
    error: "not_found",
    available: [
      "/",
      "/health",
      "/analyze",
      "/analyze/message",
      "/analyze/batch",
      "/analyze/messages",
      "/feedback",
      "/feedback/false-positive",
      "/train",
      "/model",
      "/stats",
      "/prune"
    ]
  });
});

// Error handler
// Developed by Aodhan Ferry.
app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Unhandled error:", err);
    res.status(500).json({
      error: "internal_server_error",
      message: process.env.NODE_ENV === "development" ? getErrorMessage(err) : "An error occurred"
    });
  }
);

// ============= STARTUP =============

const PORT = Number(process.env.PORT) || 3001;

// Developed by Aodhan Ferry.
app.listen(PORT, () => {
  console.log(`
===============================
 Hybrid ML Email Analysis API
===============================
Version: 2.0.0-hybrid
Server running on port ${PORT}

Core Endpoints:
  GET  http://localhost:${PORT}/health
  POST http://localhost:${PORT}/analyze
  POST http://localhost:${PORT}/analyze/batch
  
Feedback & Training:
  POST http://localhost:${PORT}/feedback
  POST http://localhost:${PORT}/train
  GET  http://localhost:${PORT}/model
  POST http://localhost:${PORT}/prune

Model Status: ${scheduler.getTrainingStats().modelVersion || "Default (no training yet)"}

Ready to analyze emails with ML! 🤖
`);
});

export default app;
