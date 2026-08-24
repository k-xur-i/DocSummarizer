# 📄 DocSummarizer - AI Document Summary Assistant

An intelligent, production-ready document summarization web application built with **Next.js 15 (App Router)**, **Tailwind CSS**, **Tesseract.js**, **pdf-parse**, and the **Google Gemini API** (`gemini-3.6-flash`).

DocSummarizer transforms lengthy PDFs, scanned records, receipts, and images into structured, high-impact Markdown summaries featuring executive takeaways, key ideas, and actionable improvement suggestions.

🔗 **Live Demo:** [doc-summarizer-gray.vercel.app](https://doc-summarizer-gray.vercel.app/)

---

## 🏛️ Engineering Approach (Evaluation Committee Report)

> Our engineering approach prioritizes low-latency execution, cost efficiency, and resilient error recovery across serverless architectures. By decoupling document ingestion into a dual-engine pipeline, we route compute-heavy optical character recognition (OCR) directly to client-side Web Workers using Tesseract.js while processing digital PDFs via serverless Route Handlers using pdf-parse. This deliberate division of labor eliminates heavy binary dependencies on the server, avoids cold-start execution penalties, and completely prevents Vercel serverless function timeouts on scanned image uploads. On the intelligence layer, we interface with Google's high-speed Gemini 3.6 Flash model through the official `@google/genai` SDK, enforcing deterministic output quality with specialized system prompts across three distinct summary tiers: Short (Executive TL;DR), Medium (Standard Highlights), and Long (Deep Dive Breakdown). Defensive engineering practices are embedded at every touchpoint: strict client-side 4MB payload validation blocks oversized documents upfront, interactive visual skeletons with live progress meters eliminate perceived latency, and granular try/catch middleware intercepts API rate limits (HTTP 429) to offer non-blocking retry workflows. The entire frontend is built on Next.js 15 App Router and Tailwind CSS, delivering a type-safe, mobile-responsive, production-ready document synthesis assistant.

---

## 🚀 Key Features

* **Drag-and-Drop Ingestion:** Fluid upload zone supporting `.pdf`, `.png`, `.jpg`, `.jpeg`, and `.webp` with real-time format detection and preview cards.
* **Client-Side 4MB Gatekeeper:** Immediate pre-flight file size validation that intercepts oversized documents before network transmission.
* **Dual-Engine Text Extraction:**
  * **Digital PDFs:** Server-side parsing via `pdf-parse` Route Handler.
  * **Images & Scanned Documents:** In-browser OCR via `Tesseract.js` Web Worker with live recognition percentage callbacks.
* **3-Tier AI Summaries (Google Gemini 3.6 Flash):**
  1. **Short (TL;DR):** 150–250 words, executive synopsis, 3–5 bullet points, core takeaways, and quick action items.
  2. **Medium (Standard):** 350–550 words, thematic highlights, comprehensive key ideas, and 3–5 improvement suggestions.
  3. **Long (Deep Dive):** 700+ words, exhaustive section-by-section breakdown, evidence/data points, and critical recommendations.
* **Structured Markdown Rendering:** Clean typography rendering powered by `react-markdown` and `remark-gfm` with support for tables, blockquotes, syntax code, and bold emphasis.
* **Dual-View Switcher:** Seamlessly toggle between the rendered **AI Summary** and the **Raw Extracted Text**.
* **One-Click Export & Clipboard:** Copy formatted summaries or download `.md` files directly.
* **Production Resilience & Rate-Limit Shield:** Catches Gemini API rate limits (`HTTP 429`), authentication errors, and service overloads with clear UI alert cards and instant retry actions.

---

## 🛠️ Tech Stack Breakdown

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js 15 (App Router, React 19) | Server Components, Route Handlers, and client routing |
| **Language** | TypeScript | End-to-end type safety across components and API routes |
| **Styling** | Tailwind CSS & Lucide Icons | Responsive modern design system and accessible icons |
| **AI / LLM** | Google Gemini API (`gemini-3.6-flash`) | High-speed, high-context document summarization |
| **AI SDK** | `@google/genai` | Official Google Gen AI SDK integration |
| **PDF Extraction** | `pdf-parse` | Serverless Node.js buffer extraction for native PDF text |
| **OCR Engine** | `Tesseract.js` | Client-side Web Worker OCR for images and scans |
| **Markdown** | `react-markdown` + `remark-gfm` | GitHub-Flavored Markdown parsing and rendering |
| **Hosting Target** | Vercel | Edge and serverless cloud deployment |

---

## 📂 Project Architecture

```
docsummarizer/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── parse-pdf/
│   │   │   │   └── route.ts          # Server-side PDF extraction endpoint
│   │   │   └── summarize/
│   │   │       └── route.ts          # Gemini 3.6 Flash summarization endpoint
│   │   ├── globals.css               # Design tokens & theme variables
│   │   ├── layout.tsx                # Root layout & document metadata
│   │   └── page.tsx                  # Interactive 2-column dashboard
│   ├── components/
│   │   ├── LengthSelector.tsx        # Summary tier dropdown selector
│   │   ├── MarkdownRenderer.tsx      # GFM-compliant markdown display
│   │   ├── Navbar.tsx                # Top navigation header & status pills
│   │   ├── SummaryOutput.tsx         # Summary container, tabs & loading skeleton
│   │   └── UploadZone.tsx            # Drag-and-drop zone with 4MB validation
│   └── lib/
│       ├── extractor.ts              # Unified document extraction router
│       ├── ocr.ts                    # Tesseract.js client worker service
│       └── utils.ts                  # ClassName merging and size formatters
├── .env.example                      # Environment variables template
├── instructions.md                   # Feature specifications control file
├── rules.md                          # Pair-programming governance rules
├── package.json                      # Dependencies and build scripts
└── tsconfig.json                     # TypeScript compiler configuration
```

---

## ⚡ Getting Started

### 1. Prerequisites
- **Node.js**: v18.17+ or v20+ (tested on Node v24)
- **npm** (or pnpm / yarn)
- **Google Gemini API Key**: Obtainable from [Google AI Studio](https://aistudio.google.com/)

### 2. Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/k-xur-i/DocSummarizer.git
   cd DocSummarizer
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root directory:
   ```bash
   cp .env.example .env.local
   ```
   Add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Build for Production:**
   ```bash
   npm run build
   npm run start
   ```

---

## 🔒 Security & Performance Considerations

1. **API Key Isolation:** `GEMINI_API_KEY` is strictly accessed in server-side Route Handlers (`src/app/api/summarize/route.ts`) and is never leaked to the client bundle.
2. **Client-Side Offloading:** OCR computation executes within client Web Workers, keeping serverless invocations under Vercel execution limits and reducing infrastructure costs.
3. **Payload Boundaries:** Server-side guards reject payloads over 4MB with `HTTP 413 Payload Too Large` to prevent denial-of-service or memory spikes.
4. **Resilient Error Classification:** API routes distinguish between authentication errors (`401`), rate limits (`429`), server overloads (`503`), and malformed requests (`400`), rendering tailored UI resolution cards.

---

## 📄 License
This project is licensed under the MIT License.
