import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function POST(request: NextRequest) {
  try {
    const { userPrompt } = await request.json();

    if (!userPrompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    // Use OpenAI to generate the prompt
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that generates image generation prompts. Always respond with valid JSON in this format: {"prompt": "your generated prompt here"}. The prompt should be detailed and optimized for logo generation.'
          },
          {
            role: 'user',
            content: userPrompt
          }
        ],
        temperature: 1,
        max_tokens: 500,
        response_format: { type: 'json_object' }
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );

    const content = response.data.choices[0].message.content;
    const parsedResponse = JSON.parse(content);
    
    if (parsedResponse.prompt) {
      return NextResponse.json({
        prompt: parsedResponse.prompt
      });
    }
    
    throw new Error("Invalid response format");

  } catch (error) {
    console.error("Error generating prompt:", error);
    return NextResponse.json(
      {
        prompt: "",
        error: error instanceof Error ? error.message : "Unknown error occurred"
      },
      { status: 500 }
    );
  }
}

