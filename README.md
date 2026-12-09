# NPI Readiness Prioritizer

An interactive version of the scoring model from the NPI Service Readiness case. It ranks the 18 case projects on eight weighted factors, recommends the top five, and lets you:

- add, edit or delete projects (new ones are tagged **Mock**), with a live score preview while you type
- move the eight weight sliders or pick a preset (Base, Strategy-led, Economics-led, Equal, No timing)
- set a CapEx cap and an engineering-weeks cap
- change the decision date used for timing urgency
- open a full score breakdown for any project (input, calculation, weight, points)

Changes are saved in the browser (localStorage). "Reset to the original 18" restores the dataset.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # checks the scores still match the Excel model
npm run build    # production build into dist/
```

Requires Node 20 or newer.

## Deploy to Vercel

**Option A, from GitHub (recommended)**

1. Push this folder to a new GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel detects Vite. Keep the defaults (build `npm run build`, output `dist`) and click **Deploy**.

**Option B, from your terminal**

```bash
npm i -g vercel
vercel          # first deploy, follow the prompts
vercel --prod   # promote to production
```

## Project layout

```
src/
  data/projects.ts        the 18 case projects (edit here to change the base dataset)
  lib/scoring.ts          the model: normalization, weights, ranking, budget caps
  lib/scoring.test.ts     tests that pin the Excel results (Torpedo 81.7 and so on)
  lib/storage.ts          localStorage load and save
  components/             Header, Hero, Controls, RankingTable, ProjectForm, Breakdown, Method
  styles.css              all styling; theme variables at the top
```

## The model

Each factor is scaled to 0 to 1, multiplied by its weight, and summed. Score = sum(factor × weight) ÷ sum(weights) × 100.

| Factor | Base weight | 0 to 1 scaling |
|---|---|---|
| Service events | 20 | (events − min) ÷ (max − min) |
| Strategic priority | 15 | (rating − 1) ÷ 4 |
| Timing urgency | 15 | 1 − slack ÷ 20, capped 0 to 1; slack = weeks to ship − max(ETE, engineering) |
| Customer dependency | 10 | High 1, Medium 0.5, Low 0 |
| Readiness gap | 10 | 1 − average(calibration %, repair %) |
| Current risk | 10 | Critical 1, High 0.67, Medium 0.33, Low 0 |
| Investment efficiency | 10 | ln(events × margin per event ÷ CapEx), then min-max |
| Data confidence | 10 | High 1, Medium 0.5, Low 0 |

Min and max are recalculated across every project on the list, mock ones included.

## Branding note

The look (white pages, red accents, grey neutrals, product-style illustration) is inspired by test and measurement company sites, but the site uses its own mark and an original instrument illustration. It is a personal interview tool, not an official company site, so don't add another company's logo, wordmark or product photos without permission.
