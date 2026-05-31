# @pastoral/relevance-detection-api

Hybrid relevance detection API for Outlook/Teams messages. It blends rule-based features with a lightweight online-learning model, exposes HTTP endpoints for analysis and feedback, and supports scheduled training from collected feedback.

## How it works (code overview)

- **Feature extraction** (`src/hybrid-scorer.ts`): `extractFeatures` builds a privacy-safe numeric vector (keyword counts, urgency/negative terms, student indicators, late-night/time references, importance, body length/html heaviness). Attribution comments mark functions as Developed by Aodhan Ferry.
- **Scoring pipeline** (`src/hybrid-scorer.ts`): `HybridScorer` applies a sigmoid-weighted model to produce a relevance confidence and category scores, then `analyzeEmail` determines decision/category, rationale, and flags for auto-approve or review. It guards marketing-like emails with minimal context.
- **Feedback + training** (`src/feedback-handler.ts`): `FeedbackStore` persists feedback JSON and weights; `TrainingScheduler` loads prior weights, records user feedback, prunes old data, and can run batch training (`trainModel`) to update weights.
- **API layer** (`src/index.ts`): Express routes normalize payloads, run analysis, persist stubs for feedback, capture false-positive clicks, accept feedback submissions, trigger training, prune old feedback, and surface model stats/health.
- **Scripts** (`scripts/`): Helpers to analyze sample input (`analyze-input.ts`), generate training batches, watch shared output folders, and trigger training manually.
- **Tests** (`tests/tests.ts`): Node test coverage for feature extraction, relevance decisions, batch stats, message normalization, and weight updates via feedback.

## Key endpoints

- `POST /analyze` — analyze a single email payload.
- `POST /analyze/message` — analyze a Teams/message signal (normalized internally).
- `POST /analyze/batch` and `POST /analyze/messages` — batch analysis for emails or message signals.
- `POST /feedback` — receive user feedback (production code would call `scheduler.recordFeedback` with stored analysis/features).
- `POST /train` — trigger model training from saved feedback (requires at least 10 records).
- `GET /model` — model version, last trained timestamp, feedback count.
- `GET /health` — service status and current model metadata.
- `POST /prune` — prune old feedback files (default 90 days).
- `GET /feedback/false-positive` — track “mark as not relevant” clicks and, if cached features exist, store feedback.

## Running locally

```bash
pnpm install
pnpm --filter relevance-detection-api dev   # or npm run dev in this package
# API starts on PORT (default 3001)
```

## Student Support Intelligence Dashboard

The React/TypeScript/Tailwind frontend lives in `frontend/`.

```bash
cd frontend
npm install
npm run dev
```

In another terminal, run the API:

```bash
npm run dev:api
```

The dashboard expects the API at `http://localhost:3001` by default. To point it elsewhere, create `frontend/.env` from `frontend/.env.example` and change `VITE_API_BASE_URL`.

## Training loop

1) Collect feedback via API or UI; feedback is stored as JSON in `data/feedback/`.
2) Run `POST /train` or `pnpm --filter relevance-detection-api run train-from-feedback` to update weights.
3) Weights are saved to `data/weights.json` and loaded on startup by `TrainingScheduler.initialize()`.
