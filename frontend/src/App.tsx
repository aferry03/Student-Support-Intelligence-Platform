import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Send,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Upload
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001";

type Decision = "relevant" | "not_relevant";
type Category = "attendance" | "wellbeing" | "progress" | "adjustment" | "other" | "not_relevant";

type RationaleEntry = {
  type: "keyword" | "entity" | "context" | "pattern";
  value: string;
};

type Analysis = {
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
};

type AnalyzedItem = {
  id: string;
  subject: string;
  sender: string;
  sender_email: string;
  received_datetime: string;
  body_preview: string;
  analysis: Analysis;
};

type ModelInfo = {
  version: string;
  lastTrained: string;
  feedbackCount: number;
  status: string;
  nextTrainingAt: string;
};

type HealthInfo = {
  status: string;
  model?: {
    version: string;
    lastTrained: string | null;
    feedbackCount: number;
  };
};

const sampleMessage = `Subject: Urgent support request
From: Alex Student <a.student@qub.ac.uk>

Hi, I missed class this week and I am struggling with anxiety. Could I book an appointment with student support tomorrow?`;

const categoryLabels: Record<Category, string> = {
  attendance: "Attendance",
  wellbeing: "Wellbeing",
  progress: "Progress",
  adjustment: "Adjustment",
  other: "Other",
  not_relevant: "Not relevant"
};

const categoryColors: Record<Category, string> = {
  attendance: "#2563eb",
  wellbeing: "#059669",
  progress: "#d97706",
  adjustment: "#7c3aed",
  other: "#475569",
  not_relevant: "#94a3b8"
};

const formatPercent = (value: number) => `${Math.round(value * 100)}%`;

const parsePlainTextMessage = (text: string) => {
  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const subjectLine = lines.find((line) => /^subject:/i.test(line));
  const fromLine = lines.find((line) => /^from:/i.test(line));
  const body = lines.filter((line) => !/^subject:/i.test(line) && !/^from:/i.test(line)).join("\n").trim();
  const emailMatch = fromLine?.match(/<([^>]+)>/) ?? fromLine?.match(/([\w.+-]+@[\w.-]+\.\w+)/);

  return {
    id: `dashboard-${Date.now()}`,
    subject: subjectLine?.replace(/^subject:\s*/i, "") || "Student support message",
    sender: fromLine?.replace(/^from:\s*/i, "").replace(/<[^>]+>/, "").trim() || "Unknown sender",
    sender_email: emailMatch?.[1] || "unknown@local",
    received_datetime: new Date().toISOString(),
    body_preview: body.slice(0, 160),
    body_content: body || text,
    is_read: false,
    has_attachments: false,
    importance: /urgent|asap|emergency/i.test(text) ? "high" : "normal",
    to_recipients: ["student-support@qub.ac.uk"],
    cc_recipients: []
  };
};

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    },
    ...init
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message || payload.error || `Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function App() {
  const [input, setInput] = useState(sampleMessage);
  const [items, setItems] = useState<AnalyzedItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [model, setModel] = useState<ModelInfo | null>(null);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTraining, setIsTraining] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selected = items.find((item) => item.id === selectedId) ?? items[0];

  const analytics = useMemo(() => {
    const total = items.length || 1;
    const relevant = items.filter((item) => item.analysis.decision === "relevant").length;
    const review = items.filter((item) => item.analysis.needsReview).length;
    const averageConfidence =
      items.reduce((sum, item) => sum + item.analysis.confidence, 0) / Math.max(items.length, 1);

    const byCategory = Object.entries(categoryLabels).map(([category, label]) => ({
      category,
      label,
      count: items.filter((item) => item.analysis.category === category).length
    }));

    return {
      total: items.length,
      relevant,
      notRelevant: items.length - relevant,
      review,
      averageConfidence,
      relevanceRate: relevant / total,
      byCategory
    };
  }, [items]);

  const refreshStatus = async () => {
    const [modelInfo, healthInfo] = await Promise.all([
      apiRequest<ModelInfo>("/model"),
      apiRequest<HealthInfo>("/health")
    ]);
    setModel(modelInfo);
    setHealth(healthInfo);
  };

  useEffect(() => {
    refreshStatus().catch((err) => setError(err.message));
  }, []);

  const analyzeInput = async () => {
    setError(null);
    setNotice(null);
    setIsAnalyzing(true);

    try {
      const trimmed = input.trim();
      const parsed = trimmed.startsWith("[") || trimmed.startsWith("{") ? JSON.parse(trimmed) : parsePlainTextMessage(trimmed);
      const payloads = Array.isArray(parsed) ? parsed : [parsed];
      const response = await apiRequest<{ emails?: AnalyzedItem[] }>("/analyze/batch", {
        method: "POST",
        body: JSON.stringify({ emails: payloads })
      });
      const analyzed = response.emails ?? [];
      setItems(analyzed);
      setSelectedId(analyzed[0]?.id ?? null);
      setNotice(`Analyzed ${analyzed.length} message${analyzed.length === 1 ? "" : "s"}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not analyze messages");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    setInput(await file.text());
  };

  const submitFeedback = async (actualDecision: Decision) => {
    if (!selected) return;
    setError(null);
    setNotice(null);

    try {
      await apiRequest("/feedback", {
        method: "POST",
        body: JSON.stringify({
          emailId: selected.id,
          predictedDecision: selected.analysis.decision,
          predictedCategory: selected.analysis.category,
          actualDecision,
          actualCategory: actualDecision === "relevant" ? selected.analysis.category : "not_relevant",
          advisorId: "dashboard"
        })
      });
      setNotice("Feedback sent to the relevance API.");
      await refreshStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit feedback");
    }
  };

  const triggerTraining = async () => {
    setIsTraining(true);
    setError(null);
    setNotice(null);

    try {
      const result = await apiRequest<{ success: boolean; recordsUsed: number; message: string }>("/train", {
        method: "POST",
        body: JSON.stringify({})
      });
      setNotice(`${result.message}. Records used: ${result.recordsUsed}.`);
      await refreshStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not trigger training");
    } finally {
      setIsTraining(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-700">Student Support Intelligence</p>
            <h1 className="text-2xl font-semibold tracking-normal">Relevance Detection Dashboard</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <StatusPill label="API" value={health?.status ?? "checking"} active={health?.status === "ok"} />
            <StatusPill label="Model" value={model?.status ?? "loading"} active={model?.status === "trained"} />
            <button className="icon-button" onClick={() => refreshStatus()} title="Refresh status">
              <RefreshCw size={17} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-5 py-6 xl:grid-cols-[390px_minmax(0,1fr)]">
        <section className="space-y-5">
          <div className="panel">
            <div className="panel-heading">
              <MessageSquareText size={18} />
              <h2>Upload emails/messages</h2>
            </div>
            <textarea
              className="input-area"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              spellCheck={false}
              aria-label="Email or message input"
            />
            <div className="mt-3 flex flex-wrap gap-3">
              <label className="secondary-button cursor-pointer">
                <Upload size={16} />
                Upload JSON/Text
                <input
                  className="sr-only"
                  type="file"
                  accept=".json,.txt,.csv"
                  onChange={(event) => handleFileUpload(event.target.files?.[0] ?? null)}
                />
              </label>
              <button className="primary-button" onClick={analyzeInput} disabled={isAnalyzing || !input.trim()}>
                {isAnalyzing ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                Analyze
              </button>
            </div>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <ShieldCheck size={18} />
              <h2>Retraining status</h2>
            </div>
            <div className="status-grid">
              <Metric label="Feedback" value={String(model?.feedbackCount ?? 0)} />
              <Metric label="Version" value={model?.version ?? "default"} />
              <Metric label="Last trained" value={model?.lastTrained ?? "Never"} wide />
              <Metric label="Next training" value={model?.nextTrainingAt ?? "loading"} wide />
            </div>
            <button className="secondary-button mt-4 w-full justify-center" onClick={triggerTraining} disabled={isTraining}>
              {isTraining ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
              Trigger retraining
            </button>
          </div>

          {(notice || error) && (
            <div className={error ? "alert alert-error" : "alert alert-success"}>
              {error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
              <span>{error ?? notice}</span>
            </div>
          )}
        </section>

        <section className="space-y-5">
          <div className="grid gap-4 md:grid-cols-4">
            <SummaryCard label="Messages" value={analytics.total} />
            <SummaryCard label="Relevant" value={analytics.relevant} tone="green" />
            <SummaryCard label="Needs review" value={analytics.review} tone="amber" />
            <SummaryCard label="Avg confidence" value={formatPercent(analytics.averageConfidence)} tone="blue" />
          </div>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
            <div className="panel min-h-[460px]">
              <div className="panel-heading">
                <BarChart3 size={18} />
                <h2>Classifications</h2>
              </div>
              <div className="classification-list">
                {items.length === 0 ? (
                  <EmptyState />
                ) : (
                  items.map((item) => (
                    <button
                      key={item.id}
                      className={`classification-row ${selected?.id === item.id ? "selected" : ""}`}
                      onClick={() => setSelectedId(item.id)}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`decision-dot ${item.analysis.decision}`} />
                          <p className="truncate font-medium">{item.subject}</p>
                        </div>
                        <p className="mt-1 truncate text-sm text-slate-500">{item.sender} · {item.body_preview}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatPercent(item.analysis.confidence)}</p>
                        <p className="text-sm text-slate-500">{categoryLabels[item.analysis.category]}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="panel min-h-[460px]">
              <h2 className="mb-4 text-base font-semibold">Explainability</h2>
              {selected ? (
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className={`tag ${selected.analysis.decision}`}>
                        {selected.analysis.decision === "relevant" ? "Relevant" : "Not relevant"}
                      </span>
                      <span className="text-sm font-medium">{formatPercent(selected.analysis.confidence)} confidence</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold">{selected.subject}</h3>
                    <p className="mt-1 text-sm text-slate-500">{selected.sender_email}</p>
                  </div>

                  <div className="feature-grid">
                    <Metric label="Category" value={categoryLabels[selected.analysis.category]} />
                    <Metric label="Urgency" value={formatPercent(selected.analysis.features.urgency)} />
                    <Metric label="Context" value={formatPercent(selected.analysis.features.contextRelevance)} />
                    <Metric label="Sentiment" value={selected.analysis.features.sentiment} />
                  </div>

                  <div>
                    <h3 className="mb-2 text-sm font-semibold text-slate-700">Rationale</h3>
                    <div className="space-y-2">
                      {selected.analysis.rationale.length > 0 ? (
                        selected.analysis.rationale.map((entry) => (
                          <div className="rationale-row" key={`${entry.type}-${entry.value}`}>
                            <span>{entry.type}</span>
                            <p>{entry.value.replaceAll("_", " ")}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-slate-500">No rationale returned for this result.</p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 border-t border-slate-200 pt-4">
                    <button className="secondary-button flex-1 justify-center" onClick={() => submitFeedback("relevant")}>
                      <ThumbsUp size={16} />
                      Correct
                    </button>
                    <button className="secondary-button flex-1 justify-center" onClick={() => submitFeedback("not_relevant")}>
                      <ThumbsDown size={16} />
                      Not relevant
                    </button>
                  </div>
                </div>
              ) : (
                <EmptyState />
              )}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <ChartPanel title="Category distribution">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={analytics.byCategory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {analytics.byCategory.map((entry) => (
                      <Cell key={entry.category} fill={categoryColors[entry.category as Category]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartPanel>

            <ChartPanel title="Relevance split">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Relevant", value: analytics.relevant, fill: "#059669" },
                      { name: "Not relevant", value: analytics.notRelevant, fill: "#94a3b8" }
                    ]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={92}
                    paddingAngle={3}
                  />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <p className="text-center text-sm text-slate-500">
                {formatPercent(analytics.relevanceRate)} of analyzed messages are support-relevant.
              </p>
            </ChartPanel>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatusPill({ label, value, active }: { label: string; value: string; active: boolean }) {
  return (
    <span className={`status-pill ${active ? "active" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </span>
  );
}

function Metric({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "metric wide" : "metric"}>
      <span>{label}</span>
      <strong title={value}>{value}</strong>
    </div>
  );
}

function SummaryCard({ label, value, tone = "slate" }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className={`summary-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ChartPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="panel">
      <h2 className="mb-4 text-base font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="empty-state">
      <MessageSquareText size={28} />
      <p>No classifications yet</p>
    </div>
  );
}

export default App;
