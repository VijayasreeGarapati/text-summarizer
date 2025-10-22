# Text Summarizer - Setup Instructions

This application uses Next.js, Supabase (PostgreSQL), and Google Gemini AI to provide intelligent text summarization.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier available)
- A Google Gemini API key (free tier available)

## Step 1: Supabase Setup

### 1.1 Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in with GitHub or create an account
3. Click "New Project"
4. Fill in:
   - **Project Name**: `text-summarizer` (or your preferred name)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to your users
5. Click "Create new project" and wait ~2 minutes

### 1.2 Get Your API Credentials

1. Once the project is ready, go to **Project Settings** (gear icon)
2. Navigate to **API** section
3. Copy these values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

### 1.3 Create the Database Table

1. Go to **SQL Editor** in the left sidebar
2. Click **New Query**
3. Copy and paste the contents of `database/schema.sql`
4. Click **Run** or press `Ctrl/Cmd + Enter`
5. You should see "Success. No rows returned"

## Step 2: Google Gemini API Key

1. Go to [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click **Create API Key**
4. Select a Google Cloud project (or create a new one)
5. Copy the generated API key

## Step 3: Environment Variables

1. In your project root, you should see a `.env.local` file
2. Open it and replace the placeholder values:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here

# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here
```

3. Save the file

## Step 4: Install Dependencies & Run

Dependencies are already installed, but if needed:

```bash
npm install
```

To start the development server:

```bash
npm run dev
```

The application will be available at [http://localhost:3001](http://localhost:3001)

## Step 5: Test the Application

1. Open your browser to `http://localhost:3001`
2. Paste any text or transcript into the textarea
3. Click "Generate Summary"
4. Wait for the AI to process (usually 3-10 seconds)
5. View your 3-point summary
6. Check Supabase to verify data was saved:
   - Go to **Table Editor** in Supabase
   - Select the `summaries` table
   - You should see your saved summaries

## Features

- **Beautiful UI**: Modern, responsive design with gradient backgrounds
- **Real-time feedback**: Loading states and error handling
- **AI-powered**: Uses Google Gemini Pro for intelligent summarization
- **Persistent storage**: All summaries saved to Supabase PostgreSQL
- **Character limit**: 50,000 characters maximum
- **Fast**: Optimized with Next.js 16 and Turbopack

## Troubleshooting

### Error: "Missing Supabase environment variables"
- Make sure `.env.local` exists and has the correct values
- Restart the dev server after changing environment variables

### Error: "Failed to save summary to database"
- Check that the `summaries` table was created correctly in Supabase
- Verify your Supabase credentials are correct
- Check the database policies (RLS) are set to allow operations

### Error: "Failed to generate summary"
- Verify your Gemini API key is valid
- Check that you haven't exceeded the API quota
- Make sure the API key has the correct permissions

### Port already in use
- The app will automatically use the next available port (3001, 3002, etc.)
- Or stop other Node processes: `killall node`

## Project Structure

```
├── app/
│   ├── api/
│   │   └── summarize/
│   │       └── route.ts        # API endpoint for summarization
│   ├── page.tsx                # Main UI page
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
├── lib/
│   └── supabase.ts             # Supabase client configuration
├── database/
│   └── schema.sql              # Database schema
└── .env.local                  # Environment variables (not in git)
```

## Next Steps

- Customize the UI colors and styling
- Add user authentication with Supabase Auth
- Add pagination to view past summaries
- Export summaries to PDF or other formats
- Add support for file uploads (PDF, DOCX, etc.)
- Deploy to Vercel or your preferred hosting platform

## Support

For issues or questions:
- Check the Next.js documentation: [https://nextjs.org/docs](https://nextjs.org/docs)
- Supabase docs: [https://supabase.com/docs](https://supabase.com/docs)
- Google AI docs: [https://ai.google.dev/docs](https://ai.google.dev/docs)
