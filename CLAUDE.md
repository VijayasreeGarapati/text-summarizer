# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Application Overview

This is a **text summarization application** that takes user-provided transcripts and generates concise 3-point summaries using Google Gemini AI. The application is built with Next.js 16 (App Router), uses Supabase for PostgreSQL storage, and is styled with Tailwind CSS.

## Key Architecture

### Stack
- **Framework**: Next.js 16 with App Router and Turbopack
- **UI**: React 19 with client-side state management, Tailwind CSS v4
- **AI**: Google Gemini API (`@google/generative-ai`)
- **Database**: Supabase (PostgreSQL with Row Level Security)
- **Deployment**: Serverless-ready (designed for Vercel/GCP)

### Data Flow
1. User pastes transcript in `app/page.tsx` (client component)
2. Frontend calls `/api/summarize` endpoint with transcript
3. API route validates input, calls Gemini API for summarization
4. Response is parsed to extract 3 summary points
5. Summary and original transcript are stored in Supabase `summaries` table
6. Frontend displays the 3-point summary with animations

### Critical Files
- **`app/page.tsx`**: Main UI with textarea input, submit button, and summary display
- **`app/api/summarize/route.ts`**: POST endpoint handling AI summarization and database storage
- **`lib/supabase.ts`**: Supabase client initialization with type definitions
- **`database/schema.sql`**: Database schema for `summaries` table with RLS policies

## Development Commands

```bash
# Start development server (usually runs on port 3001 if 3000 is in use)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Environment Variables

Required in `.env.local` (see SETUP.md for detailed setup):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
GEMINI_API_KEY=AIzaSy...
```

## Google Gemini Model Configuration

**IMPORTANT**: The Gemini API model availability changes over time. When adding or modifying AI features:

1. The current working model is `gemini-2.0-flash-exp` (as of project creation)
2. If you encounter 404 errors for models, run the test script to find available models:
   ```bash
   node test-gemini.js
   ```
3. Common model names that may or may not work depending on API version:
   - `gemini-2.0-flash-exp` ✅ (confirmed working)
   - `gemini-1.5-pro`
   - `gemini-1.5-flash`
   - `models/gemini-1.5-flash-latest`

The API uses `v1beta` endpoint via `@google/generative-ai` package.

## Database Schema

The `summaries` table structure:
```sql
id: UUID (primary key)
original_transcript: TEXT
summary_points: JSONB (array of 3 strings)
created_at: TIMESTAMP WITH TIME ZONE
updated_at: TIMESTAMP WITH TIME ZONE (auto-updated via trigger)
```

Row Level Security (RLS) is enabled with a permissive policy for development. When adding authentication, update the RLS policies in Supabase.

## API Behavior

### POST `/api/summarize`
- **Input**: `{ transcript: string }`
- **Validation**:
  - Must be non-empty string
  - Max length: 50,000 characters
- **Response**: `{ success: true, summary: { id, points: string[], created_at } }`
- **Error Response**: `{ error: string }`
- **Process**:
  1. Validates input
  2. Calls Gemini with structured prompt requesting JSON array of 3 points
  3. Parses response (tries JSON extraction first, falls back to line splitting)
  4. Inserts to Supabase
  5. Returns formatted response

## UI Patterns

- **Client Components**: Use `'use client'` directive (e.g., `app/page.tsx`)
- **Loading States**: Inline spinner SVG during API calls, disabled buttons
- **Error Handling**: Red alert box with error message from API
- **Animations**: CSS-in-JS fade-in animation for summary results
- **Responsive Design**: Tailwind utilities with mobile-first approach

## Testing

Currently no automated tests. To manually test:
1. Ensure `.env.local` is configured
2. Run `npm run dev`
3. Paste sample transcript (see SETUP.md for example)
4. Verify 3-point summary appears
5. Check Supabase Table Editor to confirm data persistence

## Extending the Application

When adding features, consider:
- **Authentication**: Integrate Supabase Auth and update RLS policies
- **History View**: Create new route to display past summaries from DB
- **Export**: Add PDF/CSV export functionality for summaries
- **File Upload**: Support PDF/DOCX parsing before summarization
- **Real-time**: Use Supabase Realtime for collaborative features
