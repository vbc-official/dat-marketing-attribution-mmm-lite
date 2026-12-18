# Practical Multi-Touch Attribution and Lightweight Media Mix Modeling (Phân bổ đa điểm chạm (MTA) và mô hình hóa hỗn hợp tiếp thị (MMM) gọn nhẹ)

> **Category / Danh mục:** Data Analytics & Spreadsheets | **Repository:** `vbc-official/dat-marketing-attribution-mmm-lite` | **License:** MIT

- **EN:** Evaluates marketing channel ROI using both user-level multi-touch attribution (linear, time-decay, Markov) and lightweight aggregate Media Mix Modeling (adstock + diminishing returns).
- **VI:** **Phân bổ đa điểm chạm (MTA) và mô hình hóa hỗn hợp tiếp thị (MMM) gọn nhẹ** - Đo lường ROI các kênh marketing bằng cả mô hình phân bổ đa điểm chạm cấp người dùng (tuyến tính, suy giảm thời gian, Markov) và MMM tổng hợp có hiệu ứng adstock và lợi suất giảm dần.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Practical Multi-Touch Attribution and Lightweight Media Mix Modeling** (**Phân bổ đa điểm chạm (MTA) và mô hình hóa hỗn hợp tiếp thị (MMM) gọn nhẹ**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Reallocating marketing budgets across Paid Search, Paid Social, Email, and Organic channels.
- Resolving discrepancies between platform-reported conversions (Meta/Google Ads) and actual backend revenue.
- Estimating diminishing returns and saturation curves when cookie/user tracking is incomplete.

**Sample Prompts (EN / VI):**
- *"Use `dat-marketing-attribution-mmm-lite` to execute Practical Multi-Touch Attribution and Lightweight Media Mix Modeling for my current project."*
- *"Áp dụng skill `dat-marketing-attribution-mmm-lite` (Phân bổ đa điểm chạm (MTA) và mô hình hóa hỗn hợp tiếp thị (MMM) gọn nhẹ) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Practical Multi-Touch Attribution and Lightweight Media Mix Modeling."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Never sum platform-reported conversions across ad networks (they double-count the same user).
- Multi-touch attribution (MTA) measures user-level touchpoints but misses offline/untracked channels; MMM captures aggregate incrementality and saturation.
- Always model adstock (carryover effect) and saturation (Hill/log diminishing returns) in Media Mix Modeling.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Channel Spend & Impressions** | Weekly/daily spend, clicks, and impressions by marketing channel. |
| **Conversion or Path Data** | Backend orders/revenue (for MMM) or user touchpoint sequences (for MTA). |
| **Control Variables** | Seasonality, promotions, price changes, and baseline organic demand. |
| **Attribution Window** | Lookback window (e.g., 7-day, 30-day) for user-level paths. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Channel Spend & Impressions": "<Weekly/daily spend, clicks, and impressions by m>",
  "Conversion or Path Data": "<Backend orders/revenue (for MMM) or user touchpo>",
  "Control Variables": "<Seasonality, promotions, price changes, and base>",
  "Attribution Window": "<Lookback window (e.g., 7-day, 30-day) for user-l>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Reconcile Backend Truth vs Ad Platforms
  - Anchor total conversions and revenue to backend order/CRM records, never ad-manager totals.
  - Deduplicate touchpoint sequences and define conversion lookback windows.

### Step 2: Compute Multi-Touch Attribution (if Path Data Exists)
  - Compare Last-Touch, First-Touch, Time-Decay, and Position-Based (40/20/40) or Markov removal-effect weights.
  - Highlight channels that act primarily as introducers vs closers.

### Step 3: Build Lightweight MMM (if Weekly Spend + Revenue Exists)
  - Transform channel spend with geometric adstock decay and diminishing-returns curve (log or Hill function).
  - Regress weekly revenue/conversions on transformed spend plus seasonality and promo controls (using Ridge/Bayesian priors to handle multicollinearity).

### Step 4: Calculate Marginal ROAS and Saturation
  - Compute both Average ROAS (contribution / spend) and Marginal ROAS (incremental return on the next $1,000 spent).
  - Identify saturated channels where marginal ROAS falls below target payback threshold.

### Step 5: Recommend Budget Reallocation and Geo-Lift Tests
  - Propose a bounded budget shift (e.g., +/- 15-20%) from saturated to high-marginal-ROAS channels.
  - Design a geo-holdout lift test to calibrate the model's highest-spend channel.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Geometric Adstock: A_t = Spend_t + lambda * A_{t-1}, where 0 <= lambda < 1 is channel decay rate.
- Marginal ROAS = d(Revenue) / d(Spend); allocate budget where Marginal ROAS is highest, not Average ROAS.
- Blended MER (Marketing Efficiency Ratio) = Total Backend Revenue / Total Marketing Spend.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Crediting Brand Search or Retargeting with 100% of conversions via Last-Touch when they mostly harvest existing demand.
- [!] Fitting unregularized OLS on highly correlated weekly ad spend, causing unstable or negative channel coefficients.
- [!] Extrapolating MMM predictions to 10x spend levels outside historical variance.

### Verification Checklist
- [ ] Channel comparison table (Spend, Platform ROAS vs Backend Attributed ROAS, Marginal ROAS).
- [ ] Response/saturation summary identifying under-invested vs saturated channels.
- [ ] Budget reallocation scenario table with projected incremental revenue.
- [ ] Validation plan using geo-lift or holdout experiments.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/dat-marketing-attribution-mmm-lite.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\dat-marketing-attribution-mmm-lite` (Windows) or `~/.gemini/config/plugins/dat-marketing-attribution-mmm-lite` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/dat-marketing-attribution-mmm-lite/` into `.agents/skills/dat-marketing-attribution-mmm-lite` or `.claude/skills/dat-marketing-attribution-mmm-lite`.

### Repository Layout / Cấu trúc tệp
```text
dat-marketing-attribution-mmm-lite/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/dat-marketing-attribution-mmm-lite/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
