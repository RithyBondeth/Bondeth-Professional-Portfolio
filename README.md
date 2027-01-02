<div align="center">

# Rithy Bondeth — Portfolio

**The professional portfolio and technical blog of Rithy Bondeth, Full Stack Developer & AI Engineer, with interactive AI labs.**

[![Live Site](https://img.shields.io/badge/Live_site-bondeth.dev-0A0A0A?style=for-the-badge&logo=vercel&logoColor=white)](https://bondeth.dev)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn/ui-000000?style=for-the-badge&logo=shadcnui&logoColor=white)

</div>

---

## Overview

This is the source of [bondeth.dev](https://bondeth.dev), the personal portfolio and technical blog of **Rithy Bondeth**, a Full Stack Developer & AI Engineer based in Phnom Penh, Cambodia. The site is fully bilingual (English and Khmer). It showcases projects, experience, and writing, and includes hands-on AI labs and an AI chatbot.

## Features

- **Landing page:** hero, about, skills, experience, education, services, projects, recommendations, media, a showreel, and contact.
- **Projects** with filterable cards, detailed case studies, and interactive walkthroughs for the four featured projects.
- **[BondethOS](https://os.bondeth.dev)** opens in a new tab from the navigation, projects section, and command palette. The standalone desktop reads public content from `/api/desktop/en` and `/api/desktop/km`. Set `NEXT_PUBLIC_BONDETH_OS_URL` to override its origin. Development defaults to `http://127.0.0.1:8889`.
- **Quick profile** at `/en/profile` and `/km/profile` with a printable overview, PDF download, and contact links. The first three public projects in `features/portfolio/data/featured.ts` appear here.
- **Bilingual MDX blog** with tags, reading progress, a table of contents, syntax highlighting, sharing, related posts, and an RSS feed.
- **AI labs:** interactive demos of LLM evaluation, RAG retrieval, structured output, agent tools, semantic search, document analysis and voice interaction.
- **AI chatbot** powered by DeepSeek with OpenAI fallback, with a pixel-art robot mascot.
- **⌘K command palette** for navigation, theme, and social links.
- **Resume page,** plus privacy and terms pages.
- **SEO:** dynamic Open Graph images, JSON-LD, a sitemap, `hreflang` alternates, and RSS.
- **Contact form** with server-side validation and a honeypot, sent through Resend.
- **Dark and light themes,** GSAP scroll animations, and ambient backgrounds, all with reduced-motion fallbacks.

## Tech Stack

| Area                  | Technology                                                                |
| --------------------- | ------------------------------------------------------------------------- |
| Framework             | Next.js 16 (App Router, React Server Components), React 19                |
| Language              | TypeScript                                                                |
| Styling               | Tailwind CSS 4, shadcn/ui styles                                          |
| Content               | MDX (next-mdx-remote, gray-matter, remark-gfm, rehype-pretty-code, Shiki) |
| Animation             | GSAP, CSS motion, d3-geo globe                                            |
| AI                    | OpenAI and DeepSeek for Byte and live labs, local deterministic tests     |
| Email                 | Resend                                                                    |
| Analytics and hosting | Vercel Analytics, Speed Insights, Vercel                                  |

## Getting Started

### Prerequisites

- Node.js 22 and npm. Use `npm ci` with the committed `package-lock.json`. The standalone [motion renderer](motion/portfolio-showreel/README.md) has its own npm lockfile.

### Installation

```bash
git clone https://github.com/RithyBondeth/Bondeth-Professional-Portfolio.git
cd Bondeth-Professional-Portfolio
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:8888](http://localhost:8888).

### Environment Variables

| Variable               | Purpose                            |
| ---------------------- | ---------------------------------- |
| `OPENAI_API_KEY`       | Judge, comparison and fallback     |
| `DEEPSEEK_API_KEY`     | Primary for Byte and most labs |
| `RESEND_API_KEY`       | Contact-form email                 |
| `CONTACT_FROM_EMAIL`   | Optional verified sender address   |
| `NEXT_PUBLIC_SITE_URL` | Optional canonical URL for SEO     |

### Byte and live AI requests

Paste the two server keys into the existing assignments in the Git-ignored `.env` file. Restart `npm run dev` and open http://localhost:8888. The labs read provider availability at request time. Keep keys out of `.env.example` and browser code.

- `npm run ai:check` reads the two keys from `.env` with Node 22.9+ and checks provider model access without generating text. It requires permission to read model metadata. Billing and completion permissions still need a live request.
- `npm run ai:vercel` performs the same checks and creates or replaces only those two secrets in the **production** environment of `rithybondeths-projects/bondeth` using the signed-in Vercel CLI. It does not push source code, deploy, or enable paid requests on previews. After syncing, deploy the updated code from `main`. An existing deployment does not receive new values.
- The example settings enable metadata logging and target 100 attempts and $0.50 estimated usage daily per server instance. A shared limit requires Redis.

Byte starts with [DeepSeek Flash](https://api-docs.deepseek.com/quick_start/pricing/) in English and Khmer and falls back to [GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini). All seven public labs start with free local demos. Only **Run Live AI** sends a live request. The optional LLM judge starts with OpenAI and falls back to DeepSeek. Other live runs start with DeepSeek and can fall back to OpenAI. Explicit comparisons in Structured Output use OpenAI for the second model. One click may start multiple calls for variants, agent steps, repairs or retries. Live endpoints require the `X-Lab-Live: 1` request header. It marks intent and does not authenticate visitors. With one key, only that provider runs. With neither key, local lab modes remain available and Byte reports that chat is unavailable.

- The alternate provider takes over on connection failures, provider timeouts, HTTP 401, 402, 404, 408, 429 or 5xx, and empty completions. A live request may reach both services. Cancellation, explicit refusals, content filtering and exhausted shared spending limits stop the request. Byte can switch during a tool follow-up and never restarts a round after streaming its text.
- The first provider’s deadline with fallback is six seconds per lab call and nine seconds for Byte to start streaming. The original overall deadlines still apply. Three consecutive transient failures pause that provider and model for 30 seconds per server instance. The final provider can retry server errors twice with backoff unless it sends Retry-After.
- Set `AI_METRICS_LOG=1` for per-attempt service, model, workload, status, fallback, success and timing without user content. Provider IDs, model names, fallback counts and pricing stay on the server. The public UI and exports use Model A and Model B.
- Optional server overrides use `OPENAI_MODEL_` followed by `BYTE`, `MODEL` (extraction), `ANSWER` (retrieval), `JUDGE`, `AGENT`, `PROMPT`, `VOICE`, `AI_GUARDRAILS`, `SEMANTIC_SEARCH` or `DOCUMENT_INTELLIGENCE`. Use compatible Chat Completions models. The OpenAI rate pair is shared across overrides, so use the default model for consistent estimates.
- DeepSeek runs with thinking disabled for interactive requests. Estimates and budget reservations use the peak uncached rates of $0.30 input and $1.20 output per million tokens. Set `LABS_DEEPSEEK_*` to override them. Actual costs can be lower during off-peak hours or with cached input. A distinct DeepSeek comparison model uses `LABS_COMPARE_*`. The default GPT-5.4 mini estimate uses $0.75 input and $4.50 output per million tokens, configurable with `LABS_OPENAI_*`.

### Bilingual provider benchmark

With both keys configured and `npm run dev` running, use `npm run benchmark:labs` for eight **billable** extraction requests plus any retries or fallbacks. This uses the full per-minute live allowance for that endpoint. Two synthetic inquiries in each language check four fields per reply. Compare completed trials, fallback counts, exact field accuracy and mean server time. A fallback does not count as a successful primary trial. Server logs retain cost estimates. These examples check extraction only and do not establish translation quality or long-term uptime.

### AI labs

All seven public labs have local modes. Use the server keys in `.env` to expose live controls. Keep provider credentials out of browser code.

- Run history keeps the latest 10 completed experiments in page memory. Leaving or refreshing the page clears history. Compare two runs, restore inputs without calling a model, or export the selected runs as JSON. Exports include inputs and results. Use sample data throughout. Timeline bars show elapsed time from the start of each run, excluding the minimum loading animation. Model reviews and generated answers are timed separately.
- **Saved versions** stores up to 20 named snapshots per lab and language in IndexedDB on this device. Each save creates a numbered revision. Load a revision into history to compare or restore it. Clearing temporary history leaves these versions intact. Delete individual versions from the library or clear site data. Anyone with access to the same browser profile may see saved data.
- **Import configuration** restores the first selected run from a matching lab and language export, with live mode off. It never executes an experiment. **Export settings only** leaves out user text, candidate answers, templates, file contents, names and results. Importing settings can replace text fields with empty values. Restore the original inputs from a saved run when needed. Model responses may vary when rerunning.
- **Run settings** offers optional in-memory result reuse for five minutes, capped at ten entries per page. Disabling reuse, changing settings or clearing history empties the cache. Original usage stays visible on reused results. Page totals count new calls only.
- Structured Output includes a browser-only JSON repair and validation panel. It accepts nested objects and arrays with `type`, `properties`, `required`, `additionalProperties` and `items` up to eight levels and 500 nodes. Compare syntax changes and reference field accuracy. Contact extraction starts in rules-only mode and can compare rules with live extraction. Comparison is opt-in. For DeepSeek-only setups, use `LABS_COMPARE_MODEL` for an alternate JSON-capable DeepSeek model. Advanced settings let you disable the default single repair attempt. A preset scores exact field matches, ignoring case and outer whitespace. Edited examples have no reference score.
- Retrieval reranks seven public excerpts using keyword scores and cosine similarity over eight curated English and Khmer topic dimensions. This vocabulary is limited to the portfolio. Use Save current policy to compare slider changes without sending another request. Generated answers must cite a selected source with a verbatim excerpt. Check the meaning against the excerpt.
- Evaluations run one case or all three edited cases. The separate dataset panel accepts up to 50 JSON rows with unique `id`, a `required` term list and `outputs` keyed by up to eight model names. Scores measure normalized substring coverage in supplied outputs. Set a baseline and edit outputs to see per-case regressions. The passing score defaults to 80% and affects the pass count independently of the weighted scores. Local checks cover patterns, known references and format. The optional model judgment stays separate from the weighted score.
- AI Agent Playground at `/{lang}/labs/ai-agent` searches and reads a bounded set of public portfolio excerpts. Local runs return excerpts. Live runs use up to three model steps to select keywords, choose sources and produce a cited answer. Enable approval to review the plan before starting. The step limit can stop after search or reading. The server checks citation IDs against the sources read. Check factual claims against the source text.
- Prompt Playground and AI Guardrails are archived. Their URLs redirect to the localized catalog. Archived API handlers return HTTP 410 by default.
- Optional AI explanations send only the query and up to three 600-character excerpts for Semantic Search and Document Intelligence. Local analysis runs independently.
- Semantic Search blends cosine similarity across ten curated bilingual topics with IDF-weighted word overlap. Edit up to 20 entries and adjust the blend. Unknown query topics fall back to word matching.
- Document Intelligence extracts dates, amounts, emails, keywords and up to three key sentences in the browser. Import UTF-8 TXT, Markdown or CSV files or PDFs with selectable text. Limits are 3 MB, 30 PDF pages and 30,000 characters. Select up to four files totaling 30,000 characters. Tesseract runs locally on PNG and JPEG inputs up to 12 megapixels and up to three textless pages in each PDF. Check the OCR before using it, especially Khmer vowel marks. Questions return matching source sentences with highlighted excerpts. Table previews use consecutive delimited lines and support up to 12 columns and 20 data rows.
- Voice AI supports interim browser dictation, an inactivity cutoff, interruption, speech timing and editable follow-ups from the last three questions. Speech services may process audio or text remotely. Local Khmer replies use bundled narration when no matching browser voice is available. See [audio credits](public/voice/km/credits.txt). For dynamic Khmer replies without a matching voice, pressing Read downloads the pinned Khmer VITS model from Hugging Face and the site’s ONNX runtime (about 137 MB combined). A worker verifies the model checksum, caches the weights when storage permits, and generates speech locally without sending answer text to the model host. Clearing site data can require another download. Only live answers send the transcript to the agent.
- Semantic Search and RAG Retrieval offer optional multilingual E5 in a browser worker. Click **Compute E5 embeddings** to download the pinned quantized `Xenova/multilingual-e5-small` model from Hugging Face (about 118 MB for weights, plus tokenizer and local runtime). The browser computes vectors locally. RAG blends 70% E5 cosine and 30% lexical score. Semantic Search uses the adjustable weight. Groups link passages above 0.85 cosine. Mark relevant rows for precision, recall and reciprocal rank. Imported configurations omit vector scores. Recompute them after import.
- `npm run dev` and `npm run build` prepare browser runtimes and OCR data in ignored `public/lab-runtime/`. If invoking Next directly, run `node scripts/prepare-lab-assets.mjs` first. The initial page does not fetch these heavy assets.
- Live runs default to 600 output tokens per call and 2,400 per run. Parallel comparisons divide the run budget equally. An ambiguous failure or missing completion count reserves the full attempted output allowance. An allowance under 64 stops the next call. The live browser deadline defaults to 19 seconds. Server deadlines can stop a request earlier.
- In DeepSeek-only mode, set `LABS_ECONOMY_PLANNING=1` to route search and source selection in the agent and Voice AI to the comparison model when both configured token rates are cheaper. Drafting remains on the primary model.
- Byte uses the same model response for its answer, expression and optional tour suggestion. Short greetings, thank-yous and tour steps run locally. Topic preferences live only in the current chat. The panel sends up to six recent messages, excluding local greetings. Byte validates animation names, tour paths and portfolio destinations before showing them.
- `AI_TOTAL_USD_LIMIT` sets a non-renewing estimated allowance shared by Byte and the labs. The example uses $7.00 combined with separate `AI_DEEPSEEK_USD_LIMIT` ($2) and `AI_OPENAI_USD_LIMIT` ($5) estimates. When one provider has too little left for a request, the gateway tries the other if available. Individual counters start when first configured. It starts when enabled and cannot see prior billing or other API clients. Without Redis the server stores only reserved microdollar amounts in `.ai-budget/reservations`, `.ai-budget/deepseek` and `.ai-budget/openai`. Keep that directory on persistent writable storage across restarts. Distributed and read-only deployments need both Upstash settings for a single durable counter. Switching stores starts a separate allowance. Raise the total only when funding increases.
- Set `LABS_DAILY_USD_LIMIT` to enable a separate UTC daily estimate in USD. Missing model rates block dispatch when this is set. Each attempt reserves the cost of the UTF-8 byte length of serialized messages plus 256 input tokens and the maximum output allowance. Reservations are rounded up to microdollars and never refunded. Provider billing may differ. Keep provider-side billing limits in place.
- Page metrics track time to response headers, request duration, API success, cache hits, last observed model status, request failures, model calls, and reported tokens since page load or the last reset. Mean duration uses retained runs. Cancelled requests may still incur charges. Set `LABS_METRICS_LOG=1` to log route, status, timing and usage without prompts or replies. Estimates depend on configured rates and provider reports.
- Each endpoint allows 30 local or 8 live requests per client per minute. Set `LABS_DAILY_CALL_LIMIT` to cap upstream calls per UTC day across Byte and labs, including repairs and fallbacks. The default is 600. Zero disables upstream calls. Configure both Upstash Redis REST variables for cross-instance counters. Without either variable, limits apply per instance and reset on restart. An incomplete or unavailable configured store blocks requests. Use a trusted reverse proxy that sets the client IP headers.
- Run `npm test` for isolated route and domain checks. After building, run `npx playwright test tests/browser/labs.spec.ts tests/browser/advanced-labs.spec.ts` for bilingual UI tests. These tests use simulated provider responses.

### Scripts

| Command                     | Description                                              |
| --------------------------- | -------------------------------------------------------- |
| `npm run dev`               | Start the development server on port 8888                |
| `npm run build`             | Create a production build                                |
| `npm run start`             | Serve the production build                               |
| `npm run lint`              | Check code and architectural import boundaries           |
| `npm run typecheck`         | Check TypeScript, including unused locals and parameters |
| `npm run format`            | Format maintained source and configuration               |
| `npm run format:check`      | Verify formatting                                        |
| `npm run check:unused`      | Detect unused files, exports, and dependencies           |
| `npm test`                  | Run unit and regression tests                            |
| `npm run test:blog-browser` | Run blog and portfolio browser tests after building      |
| `npm run test:rag`          | Test the RAG retrieval lab                               |
| `npm run test:motion`       | Test the reduced-motion preferences                      |
| `npm run generate:globe`    | Regenerate the globe land-dot lattice                    |
| `npm run generate:profile`  | Regenerate GitHub profile SVG artwork                    |

For browser tests, run `npx playwright install --only-shell chromium` once or use `PLAYWRIGHT_CHANNEL=chrome npm run test:blog-browser` with an installed Chrome browser. The contact test intercepts the request locally.

## Portfolio analytics

Vercel Analytics records `project_viewed` with the project slug and language, `cv_downloaded` with the link source, and `contact_form_submitted` after a successful API response. The PDF event measures a link click. Form contents stay out of analytics. Check Speed Insights for field performance after deployment.

## Project Structure

```text
Bondeth-Professional-Portfolio/
├── app/                 # Next.js routes, metadata, API adapters, global styles
├── features/            # Portfolio, blog, labs, chatbot, contact, navigation, legal
│   └── <feature>/       # Domain rules/types, data, components, server adapters
├── shared/              # Reusable UI, hooks, localization, libraries, infrastructure
├── content/blog/        # English and Khmer MDX posts
├── public/              # Website images, videos, logos, resume PDF
├── scripts/             # Repeatable asset generators
├── tests/               # Blog content, RAG retrieval, motion preferences
├── motion/              # Editable showreel sources and archived inputs
├── github-profile/      # Profile artwork and generator
├── docs/architecture.md # Dependency boundaries and naming conventions
└── proxy.ts             # Locale detection and redirects
```

See [architecture guidance](docs/architecture.md) for layer boundaries and conventions. Use npm and the committed `package-lock.json` for reproducible installs.

## Content

- All portfolio data (bio, skills, experience, projects, education) lives in `features/portfolio/data/portfolio.ts`, with Khmer overrides in `features/portfolio/data/localized-content.km.ts`.
- Blog posts are MDX files in `content/blog/`, with frontmatter for `title`, `date`, `excerpt`, `tags`, and an optional cover image.

## Deployment

The site is deployed on [Vercel](https://vercel.com). Set the environment variables in the project settings and push to `main`.

## Author

**Rithy Bondeth** — Full Stack Developer & AI Engineer

[![Portfolio](https://img.shields.io/badge/Portfolio-0A0A0A?style=for-the-badge&logo=vercel&logoColor=white)](https://bondeth.dev)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/RithyBondeth)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/rithy-bondeth-484073282/)

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details.
