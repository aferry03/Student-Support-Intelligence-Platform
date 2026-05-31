/**
 * Feedback Collection & Model Training Handler
 * Handles storing feedback and periodic retraining
 */

import * as fs from "fs";
import * as path from "path";
import {
  analyzeEmail,
  submitFeedback,
  trainFromFeedback,
  loadWeights,
  exportWeights,
  type FeedbackRecord,
  type ModelWeights,
  type AnalyzedEmail,
  type Decision,
  type Category
} from "./hybrid-scorer.js";

// ============= FEEDBACK STORAGE =============

// Developed by Aodhan Ferry.
class FeedbackStore {
  private feedbackDir: string;
  private weightsPath: string;
  
  // Developed by Aodhan Ferry.
  constructor(dataDir: string = "./data") {
    this.feedbackDir = path.join(dataDir, "feedback");
    this.weightsPath = path.join(dataDir, "weights.json");
    this.ensureDirectories();
  }
  
  // Developed by Aodhan Ferry.
  private ensureDirectories(): void {
    if (!fs.existsSync(this.feedbackDir)) {
      fs.mkdirSync(this.feedbackDir, { recursive: true });
    }
  }
  
  /**
   * Save feedback (privacy-safe: only features, not content)
   * Developed by Aodhan Ferry.
   */
  public saveFeedback(feedback: FeedbackRecord): void {
    const filename = `feedback_${feedback.timestamp.replace(/[:.]/g, "-")}_${feedback.emailId}.json`;
    const filepath = path.join(this.feedbackDir, filename);
    
    fs.writeFileSync(filepath, JSON.stringify(feedback, null, 2));
    console.log(`✓ Feedback saved: ${filename}`);
  }
  
  /**
   * Load all feedback records
   * Developed by Aodhan Ferry.
   */
  public loadAllFeedback(): FeedbackRecord[] {
    const files = fs.readdirSync(this.feedbackDir)
      .filter(f => f.startsWith("feedback_") && f.endsWith(".json"));
    
    return files.map(file => {
      const content = fs.readFileSync(path.join(this.feedbackDir, file), "utf-8");
      return JSON.parse(content) as FeedbackRecord;
    });
  }
  
  /**
   * Load feedback for specific advisor (for personalization)
   * Developed by Aodhan Ferry.
   */
  public loadAdvisorFeedback(advisorId: string): FeedbackRecord[] {
    return this.loadAllFeedback().filter(f => f.advisorId === advisorId);
  }
  
  /**
   * Save trained weights
   * Developed by Aodhan Ferry.
   */
  public saveWeights(weights: ModelWeights): void {
    fs.writeFileSync(this.weightsPath, JSON.stringify(weights, null, 2));
    console.log(`✓ Weights saved: ${this.weightsPath}`);
  }
  
  /**
   * Load weights
   * Developed by Aodhan Ferry.
   */
  public loadWeights(): ModelWeights | null {
    if (!fs.existsSync(this.weightsPath)) {
      return null;
    }
    
    const content = fs.readFileSync(this.weightsPath, "utf-8");
    return JSON.parse(content) as ModelWeights;
  }
  
  /**
   * Clear old feedback (privacy: keep only last N days)
   * Developed by Aodhan Ferry.
   */
  public pruneOldFeedback(daysToKeep: number = 90): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    
    const files = fs.readdirSync(this.feedbackDir)
      .filter(f => f.startsWith("feedback_") && f.endsWith(".json"));
    
    let deleted = 0;
    for (const file of files) {
      const filepath = path.join(this.feedbackDir, file);
      const content = fs.readFileSync(filepath, "utf-8");
      const feedback = JSON.parse(content) as FeedbackRecord;
      
      if (new Date(feedback.timestamp) < cutoffDate) {
        fs.unlinkSync(filepath);
        deleted++;
      }
    }
    
    console.log(`✓ Pruned ${deleted} old feedback records`);
  }
}

// ============= TRAINING SCHEDULER =============

// Developed by Aodhan Ferry.
export class TrainingScheduler {
  private store: FeedbackStore;
  
  // Developed by Aodhan Ferry.
  constructor(dataDir?: string) {
    this.store = new FeedbackStore(dataDir);
  }
  
  /**
   * Train model from all accumulated feedback
   * Developed by Aodhan Ferry.
   */
  public async trainModel(): Promise<{ success: boolean; recordsUsed: number; version: string }> {
    console.log("\n=== Starting Model Training ===");
    
    // Load all feedback
    const feedback = this.store.loadAllFeedback();
    
    if (feedback.length < 10) {
      console.log(`⚠ Not enough feedback yet (${feedback.length}/10). Using default weights.`);
      return { success: false, recordsUsed: feedback.length, version: "default" };
    }
    
    console.log(`Training on ${feedback.length} feedback records...`);
    
    // Train new weights
    const newWeights = trainFromFeedback(feedback);
    
    // Save weights
    this.store.saveWeights(newWeights);
    
    // Load into active scorer
    loadWeights(newWeights);
    
    console.log("✓ Training complete!");
    console.log(`  Version: ${newWeights.version}`);
    console.log(`  Last trained: ${newWeights.lastTrained}`);
    
    return {
      success: true,
      recordsUsed: feedback.length,
      version: newWeights.version
    };
  }
  
  /**
   * Initialize: Load existing weights if available
   * Developed by Aodhan Ferry.
   */
  public initialize(): void {
    const weights = this.store.loadWeights();
    if (weights) {
      loadWeights(weights);
      console.log(`✓ Loaded weights from ${weights.lastTrained}`);
    } else {
      console.log("Using default weights (no trained model found)");
    }
  }
  
  /**
   * Save feedback after user reviews email
   * Developed by Aodhan Ferry.
   */
  public recordFeedback(
    analyzedEmail: AnalyzedEmail,
    userDecision: Decision,
    userCategory: Category,
    advisorId?: string
  ): void {
    if (!analyzedEmail.features) {
      console.warn("Cannot record feedback: no features in analyzed email");
      return;
    }
    
    const feedback = submitFeedback(
      analyzedEmail.id,
      analyzedEmail.features,
      analyzedEmail.analysis.decision,
      analyzedEmail.analysis.category,
      userDecision,
      userCategory,
      advisorId
    );
    
    this.store.saveFeedback(feedback);
  }
  
  /**
   * Prune old data for privacy compliance
   * Developed by Aodhan Ferry.
   */
  public pruneOldData(daysToKeep: number = 90): void {
    this.store.pruneOldFeedback(daysToKeep);
  }
  
  /**
   * Get training statistics
   * Developed by Aodhan Ferry.
   */
  public getTrainingStats(): {
    totalFeedback: number;
    lastTraining: string | null;
    modelVersion: string | null;
  } {
    const feedback = this.store.loadAllFeedback();
    const weights = this.store.loadWeights();
    
    return {
      totalFeedback: feedback.length,
      lastTraining: weights?.lastTrained || null,
      modelVersion: weights?.version || null
    };
  }
}

// ============= EXAMPLE USAGE =============

// Developed by Aodhan Ferry.
export async function exampleUsage() {
  console.log("\n=== Hybrid Email Scorer Example ===\n");
  
  // Initialize scheduler and load weights
  const scheduler = new TrainingScheduler("./data");
  scheduler.initialize();
  
  // Example email
  const email = {
    id: "email-1",
    subject: "Need urgent pastoral support",
    sender: "John Student",
    sender_email: "john.student@qub.ac.uk",
    received_datetime: new Date().toISOString(),
    body_preview: "I am struggling with mental health...",
    body_content: "Dear Pastoral Team,\n\nI am writing to request some support as I have been struggling with my mental health lately. I would appreciate the opportunity to speak with someone about counseling services available to students.\n\nThank you,\nJohn Student",
    is_read: false,
    has_attachments: false,
    importance: "high" as const,
    to_recipients: ["pastoral-support@qub.ac.uk"],
    cc_recipients: []
  };
  
  // Analyze email
  const analyzed = analyzeEmail(email);
  
  console.log("Analysis Result:");
  console.log(`  Decision: ${analyzed.analysis.decision}`);
  console.log(`  Category: ${analyzed.analysis.category}`);
  console.log(`  Confidence: ${analyzed.analysis.confidence}`);
  console.log(`  Auto-approve: ${analyzed.analysis.autoApprove}`);
  console.log(`  Rationale: ${analyzed.analysis.rationale.map(r => r.value).join(", ")}`);
  
  // Simulate user review and feedback
  console.log("\n--- Simulating User Feedback ---");
  scheduler.recordFeedback(
    analyzed,
    "relevant", // User confirmed it's relevant
    "wellbeing", // User confirmed category
    "advisor_123"
  );
  
  // Check training stats
  const stats = scheduler.getTrainingStats();
  console.log("\nTraining Statistics:");
  console.log(`  Total feedback: ${stats.totalFeedback}`);
  console.log(`  Last training: ${stats.lastTraining || "Never"}`);
  console.log(`  Model version: ${stats.modelVersion || "Default"}`);
  
  // Train model if enough feedback
  if (stats.totalFeedback >= 10) {
    console.log("\n--- Training Model ---");
    await scheduler.trainModel();
  } else {
    console.log(`\n⚠ Need ${10 - stats.totalFeedback} more feedback records to train`);
  }
  
  // Export weights for inspection
  const currentWeights = exportWeights();
  console.log("\nCurrent Model Weights (sample):");
  console.log(`  keyword_wellbeing: ${currentWeights.weights.keyword_wellbeing?.toFixed(2)}`);
  console.log(`  student_present: ${currentWeights.weights.student_present?.toFixed(2)}`);
  console.log(`  pastoral_recipient: ${currentWeights.weights.pastoral_recipient?.toFixed(2)}`);
}

// Run example if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  exampleUsage().catch(console.error);
}
