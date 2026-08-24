# Document Summary Assistant - Instructions & Feature Specifications

## 1. Overview
The **Document Summary Assistant** is a web application built with **Next.js (App Router)** and **Tailwind CSS** that enables users to upload documents (PDFs, images, scanned files) and generate structured, multi-tier summaries using the **Google Gemini API**.

---

## 2. Core Features & Capabilities

### 2.1 Drag-and-Drop Document Ingestion
- Modern, accessible drag-and-drop zone supporting file selection via click or drop.
- Supported file types: `.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`.
- File validation: Size constraints, MIME type verification, and instant upload status feedback.
- Clean visual states for dragging, loading, processing, error, and success.

### 2.2 Text Extraction & PDF Parsing
- Extraction of native digital text from PDF files using `pdf-parse`.
- Handling multi-page documents with pagination metadata (page counts, section separation).
- Fallback detection when PDFs contain little-to-no extractable text (triggering OCR).

### 2.3 Optical Character Recognition (OCR)
- Integrated OCR using `Tesseract.js` for scanned PDFs and image files.
- Client-side or server-side worker pipeline with real-time OCR progress reporting (percentage / status updates).
- Pre-processing optimizations to maximize OCR accuracy and reduce extraction latency.

### 2.4 3-Tier AI Summaries (Google Gemini API)
- AI-driven summarization powered by the official `@google/genai` SDK or Google Gemini API.
- Three summary tiers:
  1. **TL;DR / Executive Briefing** (1–3 bullet points / concise synopsis).
  2. **Standard Summary** (Key takeaways, core arguments, section highlights).
  3. **Deep Dive / Detailed Breakdown** (Comprehensive analysis, actionable items, metrics, and question/answer insights).
- Configurable prompt templates tailored to document types (e.g., reports, legal, academic, invoices).

### 2.5 Vercel Hosting & Production Optimization
- Serverless-compatible architecture adhering to Vercel execution limits and timeout constraints.
- Edge / Node.js runtime segregation where appropriate (e.g., heavy extraction vs. streaming Gemini calls).
- Secure environment variable management for Google Gemini API keys.
- Fast initial page load with optimized asset delivery and Next.js App Router best practices.

---

## 3. Technology Stack Summary
- **Framework:** Next.js (App Router, React Server Components + Client Components)
- **Styling:** Tailwind CSS (Modern, clean, responsive UI)
- **PDF Extraction:** `pdf-parse`
- **OCR Engine:** `Tesseract.js`
- **LLM / AI:** Google Gemini API
- **Target Deployment:** Vercel
