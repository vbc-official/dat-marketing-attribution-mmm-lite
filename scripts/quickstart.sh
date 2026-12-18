#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="216"
SKILL_SLUG="dat-marketing-attribution-mmm-lite"
REPO_URL="https://github.com/vbc-official/dat-marketing-attribution-mmm-lite.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Channel Spend & Impressions" "Weekly/daily spend, clicks, and impressions by marketing channel."
  printf '  - %s: %s\n' "Conversion or Path Data" "Backend orders/revenue (for MMM) or user touchpoint sequences (for MTA)."
  printf '  - %s: %s\n' "Control Variables" "Seasonality, promotions, price changes, and baseline organic demand."
  printf '  - %s: %s\n' "Attribution Window" "Lookback window (e.g., 7-day, 30-day) for user-level paths."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Channel comparison table (Spend, Platform ROAS vs Backend Attributed ROAS, Marginal ROAS)."
  printf '%s\n' "2. [ ] Response/saturation summary identifying under-invested vs saturated channels."
  printf '%s\n' "3. [ ] Budget reallocation scenario table with projected incremental revenue."
  printf '%s\n' "4. [ ] Validation plan using geo-lift or holdout experiments."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
