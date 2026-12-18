#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
