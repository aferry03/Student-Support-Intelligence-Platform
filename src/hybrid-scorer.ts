/**
 * Hybrid Email Scorer with Machine Learning
 * Combines rule-based features with learned weights
 */

// ============= TYPES =============

export type Category =
  | "attendance"
  | "wellbeing"
  | "progress"
  | "adjustment"
  | "other"
  | "not_relevant";
export type Decision = "relevant" | "not_relevant";
export type RationaleType = "keyword" | "entity" | "context" | "pattern";

export interface RationaleEntry {
  type: RationaleType;
  value: string;
}

export interface IncomingEmail {
  id: string;
  subject: string;
  sender: string;
  sender_email: string;
  received_datetime: string;
  body_preview: string;
  body_content: string;
  is_read: boolean;
  has_attachments: boolean;
  importance: "low" | "normal" | "high";
  to_recipients: string[];
  cc_recipients: string[];
  tags?: string[]; // optional tags/labels
  folder?: string; // optional source folder name
  missed?: boolean; // optional explicit flag for missed false-negatives
}

export interface MessageSignal {
  id?: string;
  messageId?: string;
  subject?: string;
  text?: string;
  source?: string;
  timestamp?: string;
  author?: { upn?: string; displayName?: string };
  participants?: Array<{ upn?: string; displayName?: string }>;
  location?: { folder?: string };
  metadata?: { hasAttachments?: boolean; importance?: "low" | "normal" | "high" };
}

export interface TeamsMessage {
  id: string;
  subject: string;
  sender: string;
  sender_email: string;
  received_datetime: string;
  body_preview: string;
  body_content: string;
  is_read: boolean;
  has_attachments: boolean;
  importance: "low" | "normal" | "high" | string;
  to_recipients: any[];
  cc_recipients: any[];
  conversation_id: string | null;
  conversation_index: string | null;
  in_reply_to: string | null;
  is_reply: boolean;
  source: "teams";
  is_missed: boolean;
  chat_type: string | null;
  message_type: string | null;
}

export interface AnalyzedEmail extends IncomingEmail {
  analysis: EmailAnalysis;
  features?: FeatureVector; // Optional, for training
}

export interface EmailAnalysis {
  decision: Decision;
  category: Category;
  confidence: number;
  needsReview: boolean;
  autoApprove: boolean;
  rationale: RationaleEntry[];
  features: {
    urgency: number;
    sentiment: "positive" | "negative" | "neutral";
    hasStudentId: boolean;
    contextRelevance: number;
    hasTimeReference: boolean;
    lateNightMessage: boolean;
  };
}

// New types for ML
export interface FeatureVector {
  // Binary/count features (privacy-safe)
  keyword_wellbeing: number;
  keyword_attendance: number;
  keyword_progress: number;
  keyword_adjustment: number;
  keyword_other: number;
  urgent_words: number;
  negative_words: number;
  student_present: number;
  has_student_id: number;
  pastoral_recipient: number;
  late_night: number;
  has_time_ref: number;
  high_importance: number;
  exclamation_count: number;
  long_body: number;
  html_heavy: number;
  [key: string]: number; // Allow dynamic features
}

export interface ModelWeights {
  version: string;
  lastTrained: string;
  weights: Record<string, number>;
  bias: number;
  categoryWeights?: Record<Category, Record<string, number>>;
}

export interface FeedbackRecord {
  emailId: string;
  features: FeatureVector;
  predictedDecision: Decision;
  predictedCategory: Category;
  actualDecision?: Decision; // User's final decision
  actualCategory?: Category; // User's final category
  timestamp: string;
  advisorId?: string; // For personalization
}

// ============= CONFIGURATION =============

const CONFIG = {
  thresholds: {
    high: 0.75,
    low: 0.50
  },
  
  keywords: {
    wellbeing: [
      "struggling", "anxious", "anxiety", "stress", "stressed", "mental health",
      "counselling", "counseling", "wellbeing", "well-being", "overwhelmed",
      "depressed", "depression", "difficult time", "personal issues", "upset",
      "personal challenges", "support"
    ],
    attendance: [
      "missed", "absence", "absent", "away", "no show", "noshow",
      "didn't attend", "skipped", "catch up", "catch-up", "catchup"
    ],
    progress: [
      "extension", "deadline", "due date", "behind", "late", "late submission",
      "struggling with work", "falling behind", "overdue", "hand in", "coursework"
    ],
    adjustment: [
      "reasonable adjustment", "disability", "extra time", "support plan",
      "special arrangements", "access needs", "accommodations"
    ],
    other: [
      "advice", "guidance", "help", "question", "query", "appointment", "meeting",
      "schedule", "available", "inquire"
    ]
  },
  
  urgentWords: ["urgent", "asap", "emergency", "immediately", "critical", "important"],
  negativeWords: ["struggling", "difficult", "worried", "anxious", "stressed", "overwhelmed", "problem"],
  highPriorityRecipients: ["pastoral", "wellbeing", "support", "counselling", "counseling"]
};

// ============= FEATURE EXTRACTION =============

/**
 * Extract privacy-safe features from email
 * Returns numeric vector, no raw content
 * Developed by Aodhan Ferry.
 */
export function extractFeatures(email: IncomingEmail): FeatureVector {
  const text = (email.subject + '\n' + email.body_content).toLowerCase();
  const body = email.body_content || "";
  const long_body = body.length > 2000 ? 1 : 0;
  const html_heavy =
    /<html|<table|<body/i.test(body) || (body.match(/</g) || []).length >= 50 ? 1 : 0;
  
  const features: FeatureVector = {
    // Keyword counts per category
    keyword_wellbeing: countKeywords(text, CONFIG.keywords.wellbeing),
    keyword_attendance: countKeywords(text, CONFIG.keywords.attendance),
    keyword_progress: countKeywords(text, CONFIG.keywords.progress),
    keyword_adjustment: countKeywords(text, CONFIG.keywords.adjustment),
    keyword_other: countKeywords(text, CONFIG.keywords.other),
    
    // Urgency indicators
    urgent_words: countKeywords(text, CONFIG.urgentWords),
    negative_words: countKeywords(text, CONFIG.negativeWords),
    exclamation_count: Math.min((text.match(/!/g) || []).length, 5),
    
    // Entity indicators
    student_present: isStudentEmail(email.sender_email) ? 1 : 0,
    has_student_id: hasStudentId(email.body_content) ? 1 : 0,
    
    // Context
    pastoral_recipient: hasPastoralRecipient(email.to_recipients) ? 1 : 0,
    late_night: isLateNight(email.received_datetime) ? 1 : 0,
    has_time_ref: hasTimeReference(text) ? 1 : 0,
    high_importance: email.importance === "high" ? 1 : 0,
    long_body,
    html_heavy
  };
  
  return features;
}

// Developed by Aodhan Ferry.
function countKeywords(text: string, keywords: string[]): number {
  return keywords.reduce((count, keyword) => {
    return count + (text.includes(keyword.toLowerCase()) ? 1 : 0);
  }, 0);
}

// Developed by Aodhan Ferry.
function isStudentEmail(email: string): boolean {
  return /@qub\.ac\.uk$/i.test(email) && /^[a-z]\.|^s\d+/i.test(email);
}

// Developed by Aodhan Ferry.
function hasStudentId(text: string): boolean {
  return /\bstudent\s+id\s*:?\s*\d{8}\b/i.test(text) || /\b\d{8}\b/.test(text);
}

// Developed by Aodhan Ferry.
function hasPastoralRecipient(recipients: string[]): boolean {
  const recipientText = recipients.join(' ').toLowerCase();
  return CONFIG.highPriorityRecipients.some(term => recipientText.includes(term));
}

// Developed by Aodhan Ferry.
function isLateNight(timestamp: string): boolean {
  const hour = new Date(timestamp).getHours();
  return hour >= 22 || hour < 6;
}

// Developed by Aodhan Ferry.
function hasTimeReference(text: string): boolean {
  return /\b(week|monday|tuesday|wednesday|thursday|friday|today|tomorrow|yesterday|afternoon)\b/i.test(text);
}

// ============= ML MODEL =============

// Developed by Aodhan Ferry.
class HybridScorer {
  private weights: ModelWeights | null = null;
  
  // Developed by Aodhan Ferry.
  constructor(weights?: ModelWeights) {
    this.weights = weights || this.getDefaultWeights();
  }
  
   /**
    * Default hand-tuned weights (fallback)
   * Developed by Aodhan Ferry.
    */
  private getDefaultWeights(): ModelWeights {
    return {
      version: "1.0.0",
      lastTrained: new Date().toISOString(),
      bias: -2.0,
      weights: {
        keyword_wellbeing: 2.5,
        keyword_attendance: 3.0,
        keyword_progress: 2.0,
        keyword_adjustment: 2.5,
        keyword_other: 0.4,
        urgent_words: 0.8,
        negative_words: 0.8,
        student_present: 1.0,
        has_student_id: 0.5,
        pastoral_recipient: 1.5,
        late_night: 0.3,
        has_time_ref: 0.3,
        high_importance: 0.7,
        exclamation_count: 0.05,
        long_body: -1.5,
        html_heavy: -1.5
      },
      categoryWeights: {
        wellbeing: { keyword_wellbeing: 3.0, negative_words: 1.5, urgent_words: 1.0 },
        attendance: { keyword_attendance: 3.0, has_time_ref: 1.0 },
        progress: { keyword_progress: 3.0, has_time_ref: 0.8 },
        adjustment: { keyword_adjustment: 3.0 },
        other: { keyword_other: 2.0 },
        not_relevant: {}
      }
    };
  }
  
   /**
    * Sigmoid activation
   * Developed by Aodhan Ferry.
    */
  private sigmoid(x: number): number {
    return 1 / (1 + Math.exp(-x));
  }
  
   /**
    * Calculate relevance score using learned weights
   * Developed by Aodhan Ferry.
    */
  public scoreRelevance(features: FeatureVector): number {
    if (!this.weights) return 0.5;
    
    let score = this.weights.bias;
    
    for (const [feature, value] of Object.entries(features)) {
      const weight = this.weights.weights[feature] || 0;
      score += weight * value;
    }
    
    return this.sigmoid(score);
  }
  
   /**
    * Determine best category using category-specific weights
   * Developed by Aodhan Ferry.
    */
  public scoreCategories(features: FeatureVector): Record<Category, number> {
    const scores: Record<Category, number> = {
      wellbeing: 0,
      attendance: 0,
      progress: 0,
      adjustment: 0,
      other: 0,
      not_relevant: 0
    };
    
    if (!this.weights?.categoryWeights) return scores;
    
    for (const [category, weights] of Object.entries(this.weights.categoryWeights)) {
      let score = 0;
      for (const [feature, weight] of Object.entries(weights)) {
        score += (features[feature] || 0) * weight;
      }
      scores[category as Category] = score;
    }
    
    return scores;
  }
  
   /**
    * Update weights (simple online learning)
   * Developed by Aodhan Ferry.
    */
  public updateWeights(feedback: FeedbackRecord, learningRate: number = 0.1): void {
    if (!this.weights) return;
    
    const predicted = this.scoreRelevance(feedback.features);
    const actual = feedback.actualDecision === "relevant" ? 1 : 0;
    const error = actual - predicted;
    
    // Update weights using gradient descent
    for (const [feature, value] of Object.entries(feedback.features)) {
      if (this.weights.weights[feature] !== undefined) {
        this.weights.weights[feature] += learningRate * error * value * predicted * (1 - predicted);
      }
    }
    
    this.weights.bias += learningRate * error * predicted * (1 - predicted);
    this.weights.lastTrained = new Date().toISOString();
  }
  
   /**
    * Load weights from JSON
   * Developed by Aodhan Ferry.
    */
  public loadWeights(weights: ModelWeights): void {
    this.weights = weights;
  }
  
   /**
    * Export weights for persistence
   * Developed by Aodhan Ferry.
    */
  public exportWeights(): ModelWeights {
    return this.weights || this.getDefaultWeights();
  }
}

// Global scorer instance
let globalScorer = new HybridScorer();

// ============= MAIN ANALYSIS =============

/**
 * Analyze email with hybrid approach
 * Developed by Aodhan Ferry.
 */
export function analyzeEmail(email: IncomingEmail): AnalyzedEmail {
  // Extract features
  const features = extractFeatures(email);
  
  // Score relevance with ML model
  const relevanceScore = globalScorer.scoreRelevance(features);
  
  // Score categories
  const categoryScores = globalScorer.scoreCategories(features);
  
  // Find best category
  let bestCategory: Category = "not_relevant";
  let bestScore = 0;
  
  for (const [category, score] of Object.entries(categoryScores)) {
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category as Category;
    }
  }

  // Guard for long/html-heavy, low-context emails (likely non-relevant)
  const coreSignal =
    features.keyword_wellbeing +
    features.keyword_attendance +
    features.keyword_progress +
    features.keyword_adjustment;
  const lowContext =
    features.student_present === 0 &&
    features.pastoral_recipient === 0 &&
    features.has_student_id === 0 &&
    features.urgent_words === 0 &&
    features.has_time_ref === 0;
  const marketingLike = features.long_body === 1 || features.html_heavy === 1;
  const sentimentGuard = features.negative_words >= 2 ? "negative" : "neutral";

  if (coreSignal === 0 && lowContext && marketingLike) {
    const analysis: EmailAnalysis = {
      decision: "not_relevant",
      category: "not_relevant",
      confidence: 0.2,
      needsReview: false,
      autoApprove: false,
      rationale: [{ type: "pattern", value: "length_html_guard" }],
      features: {
        urgency: 0.1,
        sentiment: sentimentGuard,
        hasStudentId: false,
        contextRelevance: 0.1,
        hasTimeReference: false,
        lateNightMessage: features.late_night === 1
      }
    };

    return {
      ...email,
      analysis,
      features
    };
  }
  
  // Build rationale from top features
  const rationale = buildRationale(features, categoryScores);
  
  // Determine decision
  const decision = determineDecision(relevanceScore, bestCategory);
  
  // Additional feature calculations for response
  const sentiment = features.negative_words >= 2 ? "negative" : "neutral";
  
  const analysis: EmailAnalysis = {
    decision,
    category: bestCategory,
    confidence: Math.round(relevanceScore * 100) / 100,
    needsReview: decision === "relevant" && relevanceScore < 0.85,
    autoApprove: decision === "relevant" && relevanceScore >= 0.85,
    rationale,
    features: {
      urgency: features.urgent_words > 0 ? 0.7 : 0.3,
      sentiment,
      hasStudentId: features.has_student_id === 1,
      contextRelevance: features.pastoral_recipient === 1 ? 0.9 : 0.5,
      hasTimeReference: features.has_time_ref === 1,
      lateNightMessage: features.late_night === 1
    }
  };

  // If this email came from the "missed" bucket, treat it as a false negative and train immediately.
  if (isMissedEmail(email) && analysis && features) {
    submitFeedback(
      email.id,
      features,
      "not_relevant",
      analysis.category,
      "relevant",
      analysis.category
    );
  }
  
  return {
    ...email,
    analysis,
    features // Include for feedback collection
  };
}

// Developed by Aodhan Ferry.
export function scoreMessage(message: MessageSignal | IncomingEmail | TeamsMessage): AnalyzedEmail {
  const email = normalizeMessageToEmail(message);
  return analyzeEmail(email);
}

// Developed by Aodhan Ferry.
function normalizeMessageToEmail(message: MessageSignal | IncomingEmail | TeamsMessage): IncomingEmail {
  if (isIncomingEmail(message)) {
    return message;
  }

  if (isTeamsMessage(message)) {
    return normalizeTeamsToEmail(message);
  }

  const subject = message.subject || (message.text ? message.text.slice(0, 80) : "Message");
  const text = message.text ?? "";
  const senderName = message.author?.displayName ?? "Unknown Sender";
  const senderEmail = message.author?.upn ?? "unknown@local";
  const participants =
    message.participants?.map((p) => p.upn || p.displayName || "participant@local") ?? [];

  return {
    id: message.messageId ?? message.id ?? `msg-${Date.now()}`,
    subject,
    sender: senderName,
    sender_email: senderEmail,
    received_datetime: message.timestamp ?? new Date().toISOString(),
    body_preview: text.slice(0, 120),
    body_content: text,
    is_read: true,
    has_attachments: Boolean(message.metadata?.hasAttachments),
    importance: message.metadata?.importance ?? "normal",
    to_recipients: participants,
    cc_recipients: [],
  };
}

// Developed by Aodhan Ferry.
function normalizeTeamsToEmail(message: TeamsMessage): IncomingEmail {
  const toRecipients = Array.isArray(message.to_recipients)
    ? message.to_recipients.map((r) =>
        typeof r === "string" ? r : r?.address || r?.email || r?.id || r?.name || "recipient"
      )
    : [];

  const ccRecipients = Array.isArray(message.cc_recipients)
    ? message.cc_recipients.map((r) =>
        typeof r === "string" ? r : r?.address || r?.email || r?.id || r?.name || "recipient"
      )
    : [];

  const cleanText = (message.body_content || "").replace(/<[^>]+>/g, " ").trim();
  const bodyText = cleanText || message.body_preview || "";

  return {
    id: message.id,
    subject: message.subject || bodyText.slice(0, 80) || "Message",
    sender: message.sender,
    sender_email: message.sender_email,
    received_datetime: message.received_datetime,
    body_preview: message.body_preview || bodyText.slice(0, 120),
    body_content: bodyText,
    is_read: Boolean(message.is_read),
    has_attachments: Boolean(message.has_attachments),
    importance: (message.importance as IncomingEmail["importance"]) || "normal",
    to_recipients: toRecipients,
    cc_recipients: ccRecipients,
    tags: message.is_missed ? ["missed"] : undefined,
    folder: message.is_missed ? "missed" : undefined,
    missed: message.is_missed
  };
}

// Developed by Aodhan Ferry.
function isIncomingEmail(payload: MessageSignal | IncomingEmail): payload is IncomingEmail {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "sender_email" in payload &&
    "body_content" in payload
  );
}

// Developed by Aodhan Ferry.
function isTeamsMessage(payload: any): payload is TeamsMessage {
  return (
    payload &&
    typeof payload === "object" &&
    payload.source === "teams" &&
    "body_content" in payload &&
    "sender_email" in payload
  );
}

// Developed by Aodhan Ferry.
function buildRationale(features: FeatureVector, categoryScores: Record<Category, number>): RationaleEntry[] {
  const rationale: RationaleEntry[] = [];
  
  // Top category
  const topCategory = Object.entries(categoryScores)
    .sort(([,a], [,b]) => b - a)[0];
  if (topCategory && topCategory[1] > 0) {
    rationale.push({ type: "pattern", value: `${topCategory[0]}_pattern` });
  }
  
  // Top features
  const topFeatures = Object.entries(features)
    .filter(([key]) => !key.startsWith("keyword_"))
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3);
  
  for (const [feature, value] of topFeatures) {
    if (value > 0) {
      rationale.push({ type: "context", value: feature });
    }
  }
  
  return rationale.slice(0, 4);
}

// Developed by Aodhan Ferry.
function isMissedEmail(email: IncomingEmail | MessageSignal): boolean {
  const tags = Array.isArray((email as any).tags) ? (email as any).tags.map((t: any) => String(t).toLowerCase()) : [];
  const folder = typeof (email as any).folder === "string" ? (email as any).folder.toLowerCase() : "";
  const explicit = Boolean((email as any).missed);
  return explicit || tags.includes("missed") || folder.includes("missed");
}

// Developed by Aodhan Ferry.
function determineDecision(confidence: number, category: Category): Decision {
  if (category === "not_relevant") return "not_relevant";

  if (confidence >= CONFIG.thresholds.high) {
    return "relevant";
  }

  // Borderline / low-confidence cases fall back to not_relevant; keep needsReview for low-confidence relevants.
  return "not_relevant";
}

/**
 * Batch analysis
 * Developed by Aodhan Ferry.
 */
export function analyzeEmailBatch(emails: IncomingEmail[]): AnalyzedEmail[] {
  return emails.map(email => analyzeEmail(email));
}

/**
 * Get statistics
 * Developed by Aodhan Ferry.
 */
export function getStats(analyzedEmails: AnalyzedEmail[]) {
  return {
    total: analyzedEmails.length,
    relevant: analyzedEmails.filter(e => e.analysis.decision === 'relevant').length,
    notRelevant: analyzedEmails.filter(e => e.analysis.decision === 'not_relevant').length,
    needsReview: analyzedEmails.filter(e => e.analysis.needsReview).length,
    autoApproved: analyzedEmails.filter(e => e.analysis.autoApprove).length,
    byCategory: {
      wellbeing: analyzedEmails.filter(e => e.analysis.category === 'wellbeing').length,
      attendance: analyzedEmails.filter(e => e.analysis.category === 'attendance').length,
      progress: analyzedEmails.filter(e => e.analysis.category === 'progress').length,
      adjustment: analyzedEmails.filter(e => e.analysis.category === 'adjustment').length,
      other: analyzedEmails.filter(e => e.analysis.category === 'other').length
    }
  };
}

// ============= FEEDBACK & TRAINING =============

/**
 * Submit feedback for continuous learning
 * Developed by Aodhan Ferry.
 */
export function submitFeedback(
  emailId: string,
  features: FeatureVector,
  predictedDecision: Decision,
  predictedCategory: Category,
  actualDecision: Decision,
  actualCategory: Category,
  advisorId?: string
): FeedbackRecord {
  const feedback: FeedbackRecord = {
    emailId,
    features,
    predictedDecision,
    predictedCategory,
    actualDecision,
    actualCategory,
    timestamp: new Date().toISOString(),
    advisorId
  };
  
  // Update model with feedback (online learning)
  globalScorer.updateWeights(feedback, 0.05);
  
  return feedback;
}

/**
 * Train model from batch of feedback
 * In production, run this offline periodically
 * Developed by Aodhan Ferry.
 */
export function trainFromFeedback(feedbackRecords: FeedbackRecord[]): ModelWeights {
  const scorer = new HybridScorer();
  
  // Multiple passes over the data
  for (let epoch = 0; epoch < 10; epoch++) {
    for (const record of feedbackRecords) {
      scorer.updateWeights(record, 0.01);
    }
  }
  
  return scorer.exportWeights();
}

/**
 * Load custom weights
 * Developed by Aodhan Ferry.
 */
export function loadWeights(weights: ModelWeights): void {
  globalScorer.loadWeights(weights);
}

/**
 * Export current weights
 * Developed by Aodhan Ferry.
 */
export function exportWeights(): ModelWeights {
  return globalScorer.exportWeights();
}
