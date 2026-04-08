
# LegalWhisper — AI-Powered Pocket Lawyer

## Overview
A modern web app that helps everyday users understand legal documents and situations by translating complex legal language into plain, actionable insights using AI.

## Pages & Layout

### 1. Landing Page
- Hero section with tagline: "Legal language, simplified instantly"
- Feature highlights (document analysis, situation advisor, key clause detection)
- CTA button → "Get Started" leads to the main app
- Professional, trust-building design with legal-themed illustrations
- Disclaimer footer: "LegalWhisper is not a licensed legal advisor"

### 2. Main App — Chat Interface
- **Left sidebar**: Query/document history list with search, collapsible on mobile
- **Center panel**: Chat-style conversation view with structured AI responses
- Two input modes via tab toggle:
  - **Document Analysis**: Upload (PDF, DOCX, TXT) or paste legal text → AI returns simplified breakdown with highlighted key clauses, risks, obligations
  - **Situation Advisor**: Describe a legal situation in plain language → AI returns rights breakdown, legal implications, potential outcomes, and next-step guidance
- AI responses rendered in structured sections with markdown, color-coded tags (Risk, Obligation, Right, Key Clause)
- Streaming AI responses for real-time feel
- Persistent disclaimer banner at bottom of chat

### 3. History Page
- List of all past queries and uploaded documents
- Click to revisit any previous analysis
- Delete individual entries

## Design System
- Dark + light mode toggle in header
- Color palette: Deep navy primary, warm amber accents for highlights, red for risks, green for rights/positive items
- Clean typography, generous whitespace
- Smooth fade/slide animations on AI response sections
- Fully responsive — mobile-first layout with collapsible sidebar

## AI Integration
- Lovable Cloud backend with Edge Function calling Lovable AI Gateway
- Document text extraction on the backend (for uploaded files)
- Specialized system prompts for legal simplification and situation analysis
- Streaming responses for real-time UX

## Data & Storage
- Lovable Cloud database for conversation history and document metadata
- Storage bucket for uploaded documents
- Per-user data isolation via authentication

## Authentication
- Email/password sign-up and login via Lovable Cloud auth
- Protected routes — must be signed in to use the app

## Key UX Details
- Every AI response includes a disclaimer: "This is not legal advice"
- Color-coded badges on key clauses: 🔴 Risk, 🟡 Obligation, 🟢 Right, 🔵 Key Clause
- Copy-to-clipboard on any AI response section
- Loading skeleton animations while AI processes
