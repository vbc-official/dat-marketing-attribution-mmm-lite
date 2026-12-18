#!/usr/bin/env python3
"""Python runner and input validator for dat-marketing-attribution-mmm-lite."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def export_markdown_report(payload: Dict[str, Any], out_path: Path) -> None:
    """Write a complete Markdown audit and checklist report to disk."""
    validation = validate_payload(payload)
    sections = [
        render_runbook(payload),
        "",
        "## Readiness Assessment",
        f"- Ready: {validation['ready']}",
        f"- Readiness Score: {validation['readinessPercent']}%",
        f"- Missing Fields: {', '.join(validation['missingFields']) or 'None'}",
        "",
        "## Key Rules & Guardrails",
    ]
    for rule in SKILL_SPEC["rules"]:
        sections.append(f"- {rule}")
    sections.append("")
    sections.append("## Common Pitfalls")
    for pitfall in SKILL_SPEC["pitfalls"]:
        sections.append(f"- {pitfall}")
    out_path.write_text("\n".join(sections) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
