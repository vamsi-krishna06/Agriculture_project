# AGRI MITRA AI 🌾🤖

> **AI-Powered Agricultural Decision-Support System for Crop Health & Weather Resilience**

**Agri Mitra AI** is a production-ready MVP web application created for the Agriculture & Climate Resilience hackathon. It combines multimodal crop/leaf image diagnosis, multilingual natural-language problem description, live weather intelligence, authoritative agricultural safety rules, and a deterministic decision engine to deliver clear, actionable, time-sensitive advisories to farmers.

---

## 🌟 Key Features

1. **📸 Multimodal Vision Diagnosis**: Analyzes leaf and crop images using Gemini Vision AI to identify diseases, severity, and AI Assessment Confidence.
2. **💬 Multilingual Symptom Extraction**: Parses farmer descriptions in native Indian languages (English, Hindi, Telugu, Tamil, or code-mixed dialects).
3. **🌦️ Live Weather & Forecast Intelligence**: Integrates Open-Meteo REST API to fetch temperature, humidity, rain probability, wind speed, and 24-hour precipitation forecasts for the farmer's exact field location.
4. **⚙️ Deterministic Weather-Gating Engine**: Evaluates treatment constraints against live weather forecast data to answer: *Is it safe to spray now, or should the farmer wait for rain/wind to pass?*
5. **🌱 Scannable Farmer-Facing Results**: Presents advisories answering three core questions within seconds:
   - **WHAT IS WRONG?**
   - **WHAT SHOULD I DO?**
   - **WHEN SHOULD I ACT?**
6. **🌐 Seamless Language Switching**: Switch between English, हिन्दी, తెలుగు, and தமிழ் post-analysis without re-running vision AI.
7. **💬 Contextual Follow-Up Q&A**: Answers follow-up questions ("Can I spray tomorrow?", "Why did this happen?") with automatic fresh weather re-testing for timing queries.
8. **⚠️ Safety & Non-Hallucination**: Enforces strict static agricultural knowledge base lookup and fallback disclaimers to prevent AI hallucinations.

---

## 🏗️ System Architecture

```
                                  +---------------------------------+
                                  |    Farmer Web UI (Mobile-First) |
                                  +---------------------------------+
                                                   |
      +----------------------+---------------------+----------------------+
      |                      |                     |                      |
[📸 Crop Photo]   [💬 Text Description]   [📍 Geolocation]     [🌐 Language Selector]
      |                      |                     |
      +----------------------+                     v
                             |             [🌦️ Open-Meteo API]
                             v                     |
              +-------------------------------+    v
              | Next.js Server Route Handler  |<---+
              |        (/api/analyze)         |
              +-------------------------------+
                             |
         +-------------------+-------------------+
         |                                       |
  [Gemini Vision AI]                     [Gemini NLP AI]
  (Image Diagnosis & Confidence)     (Multilingual Symptom Extraction)
         |                                       |
         +-------------------+-------------------+
                             |
                             v
             [📚 Static Agricultural Knowledge Base]
                             |
                             v
           [⚙️ Deterministic Decision Engine & Weather Gate]
           - Evaluates Rain / Wind / Temp vs KB Constraints
           - Applies Safety Rules (No hallucinated chemicals)
                             |
                             v
           [📝 Multilingual Advisory Generator]
                             |
                             v
                +--------------------------+
                |     Scannable UI Result  |
                | 🌱 WHAT IS WRONG?        |
                | 💊 WHAT SHOULD I DO?     |
                | 🌦️ WHEN SHOULD I ACT?    |
                | ❓ WHY THIS ADVISORY?    |
                +--------------------------+
                             |
                             v
              [💬 Contextual Follow-up Chat]
             (Auto-refreshes weather if needed)
```

---

## 🛠️ Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Lucide React Icons
- **AI Engine**: Google Gemini API (`gemini-1.5-flash`)
- **Weather Provider**: Open-Meteo REST API (Free, no API key required)
- **Geocoding**: Browser Geolocation API + Nominatim / Open-Meteo Geocoding
- **Knowledge Base**: Static JSON database (`data/knowledgeBase.json`) based on ICAR guidelines

---

## 🔑 Environment Variables

The project uses server-side environment variables defined in `.env.example`.

Create a `.env.local` file in the root directory:

```bash
# Server-side Gemini API Key (NEVER expose to client)
GEMINI_API_KEY=your_gemini_api_key_here
```

> [!IMPORTANT]
> Never prefix `GEMINI_API_KEY` with `NEXT_PUBLIC_`. All AI calls are isolated inside Next.js Route Handlers (`app/api/*`).

---

## 🚀 Local Development Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

3. **Production Build & Verification**:
   ```bash
   npm run build
   npm start
   ```

---

## 📤 Manual GitHub Setup Instructions

*(Follow these steps when ready to publish your code to GitHub)*

1. Initialize local Git repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of Agri Mitra AI MVP"
   ```
2. Create a new repository on GitHub (e.g. `agri-mitra-ai`).
3. Link and push your code:
   ```bash
   git remote add origin https://github.com/your-username/agri-mitra-ai.git
   git branch -M main
   git push -u origin main
   ```

---

## ☁️ Manual Vercel Deployment Instructions

*(Follow these steps when ready to deploy your application to Vercel)*

1. Log in to [Vercel Dashboard](https://vercel.com).
2. Click **Add New** -> **Project**.
3. Import your GitHub repository `agri-mitra-ai`.
4. Under **Environment Variables**, add:
   - Key: `GEMINI_API_KEY`
   - Value: `your_actual_gemini_api_key`
5. Click **Deploy**. Vercel will automatically build and publish your Next.js application!

---

## 🛡️ Safety Disclaimer

*Agri Mitra AI provides decision-support advisories based on multimodal AI models and static agricultural guidance. It is not a scientifically validated diagnostic tool. Farmers should always verify treatment guidance with local agricultural extension officers and follow product labels.*
