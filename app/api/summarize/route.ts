import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from '@/lib/supabase';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const { transcript } = await request.json();

    // Validate input
    if (!transcript || typeof transcript !== 'string' || transcript.trim().length === 0) {
      return NextResponse.json(
        { error: 'Transcript is required and must be a non-empty string' },
        { status: 400 }
      );
    }

    if (transcript.length > 50000) {
      return NextResponse.json(
        { error: 'Transcript is too long. Maximum length is 50,000 characters.' },
        { status: 400 }
      );
    }

    // Generate summary using Gemini
    // Using gemini-2.0-flash-exp which is confirmed to work
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const prompt = `Please analyze the following transcript and provide exactly 3 key summary points.
Each point should be concise (1-2 sentences) and capture the most important information.
Format your response as a JSON array of exactly 3 strings, with no additional text or explanation.

Example format: ["Point 1 here", "Point 2 here", "Point 3 here"]

Transcript:
${transcript}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Parse the summary points from the response
    let summaryPoints: string[];
    try {
      // Try to extract JSON array from the response
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        summaryPoints = JSON.parse(jsonMatch[0]);
      } else {
        // Fallback: split by lines and take first 3 non-empty lines
        summaryPoints = text
          .split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0 && !line.match(/^\d+\.$/) && !line.match(/^[\[\]{}]$/))
          .slice(0, 3);
      }

      // Ensure we have exactly 3 points
      if (summaryPoints.length < 3) {
        throw new Error('Could not extract 3 summary points');
      }
      summaryPoints = summaryPoints.slice(0, 3);

    } catch (parseError) {
      console.error('Error parsing summary:', parseError);
      return NextResponse.json(
        { error: 'Failed to parse summary from AI response' },
        { status: 500 }
      );
    }

    // Store in Supabase
    const { data, error } = await supabase
      .from('summaries')
      .insert([
        {
          original_transcript: transcript,
          summary_points: summaryPoints,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { error: 'Failed to save summary to database' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      summary: {
        id: data.id,
        points: summaryPoints,
        created_at: data.created_at,
      },
    });

  } catch (error) {
    console.error('Error in summarize API:', error);

    // Better error message for debugging
    let errorMessage = 'An unexpected error occurred while processing your request';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
