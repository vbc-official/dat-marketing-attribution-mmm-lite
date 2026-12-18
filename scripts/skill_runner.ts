import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "216",
  "slug": "dat-marketing-attribution-mmm-lite",
  "title": "Practical Multi-Touch Attribution and Lightweight Media Mix Modeling",
  "description": "Evaluates marketing channel ROI using both user-level multi-touch attribution (linear, time-decay, Markov) and lightweight aggregate Media Mix Modeling (adstock + diminishing returns).",
  "category": "Data Analytics & Spreadsheets",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Channel Spend & Impressions",
      "detail": "Weekly/daily spend, clicks, and impressions by marketing channel."
    },
    {
      "field": "Conversion or Path Data",
      "detail": "Backend orders/revenue (for MMM) or user touchpoint sequences (for MTA)."
    },
    {
      "field": "Control Variables",
      "detail": "Seasonality, promotions, price changes, and baseline organic demand."
    },
    {
      "field": "Attribution Window",
      "detail": "Lookback window (e.g., 7-day, 30-day) for user-level paths."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Reconcile Backend Truth vs Ad Platforms",
      "actions": [
        "Anchor total conversions and revenue to backend order/CRM records, never ad-manager totals.",
        "Deduplicate touchpoint sequences and define conversion lookback windows."
      ]
    },
    {
      "stepTitle": "Compute Multi-Touch Attribution (if Path Data Exists)",
      "actions": [
        "Compare Last-Touch, First-Touch, Time-Decay, and Position-Based (40/20/40) or Markov removal-effect weights.",
        "Highlight channels that act primarily as introducers vs closers."
      ]
    },
    {
      "stepTitle": "Build Lightweight MMM (if Weekly Spend + Revenue Exists)",
      "actions": [
        "Transform channel spend with geometric adstock decay and diminishing-returns curve (log or Hill function).",
        "Regress weekly revenue/conversions on transformed spend plus seasonality and promo controls (using Ridge/Bayesian priors to handle multicollinearity)."
      ]
    },
    {
      "stepTitle": "Calculate Marginal ROAS and Saturation",
      "actions": [
        "Compute both Average ROAS (contribution / spend) and Marginal ROAS (incremental return on the next $1,000 spent).",
        "Identify saturated channels where marginal ROAS falls below target payback threshold."
      ]
    },
    {
      "stepTitle": "Recommend Budget Reallocation and Geo-Lift Tests",
      "actions": [
        "Propose a bounded budget shift (e.g., +/- 15-20%) from saturated to high-marginal-ROAS channels.",
        "Design a geo-holdout lift test to calibrate the model's highest-spend channel."
      ]
    }
  ],
  "rules": [
    "Geometric Adstock: A_t = Spend_t + lambda * A_{t-1}, where 0 <= lambda < 1 is channel decay rate.",
    "Marginal ROAS = d(Revenue) / d(Spend); allocate budget where Marginal ROAS is highest, not Average ROAS.",
    "Blended MER (Marketing Efficiency Ratio) = Total Backend Revenue / Total Marketing Spend."
  ],
  "pitfalls": [
    "Crediting Brand Search or Retargeting with 100% of conversions via Last-Touch when they mostly harvest existing demand.",
    "Fitting unregularized OLS on highly correlated weekly ad spend, causing unstable or negative channel coefficients.",
    "Extrapolating MMM predictions to 10x spend levels outside historical variance."
  ],
  "checklist": [
    "Channel comparison table (Spend, Platform ROAS vs Backend Attributed ROAS, Marginal ROAS).",
    "Response/saturation summary identifying under-invested vs saturated channels.",
    "Budget reallocation scenario table with projected incremental revenue.",
    "Validation plan using geo-lift or holdout experiments."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
