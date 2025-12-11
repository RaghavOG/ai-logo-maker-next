import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

type Provider = 'openai' | 'huggingface';

async function generateWithOpenAI(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const response = await axios.post(
    'https://api.openai.com/v1/images/generations',
    {
      model: 'dall-e-3',
      prompt: prompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
    },
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 120000,
    }
  );

  const imageUrl = response.data.data[0].url;
  const imageResponse = await axios.get(imageUrl, {
    responseType: 'arraybuffer',
  });

  const base64Image = Buffer.from(imageResponse.data, 'binary').toString('base64');
  return `data:image/png;base64,${base64Image}`;
}

async function generateWithHuggingFace(prompt: string): Promise<string> {
  const apiKey = process.env.HUGGING_FACE_API_KEY;
  if (!apiKey) {
    throw new Error('HUGGING_FACE_API_KEY is not configured');
  }

  const response = await axios.post(
    "https://api-inference.huggingface.co/models/strangerzonehf/Flux-Midjourney-Mix2-LoRA",
    { inputs: prompt },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      responseType: 'arraybuffer',
      timeout: 500000,
    }
  );

  const base64Image = Buffer.from(response.data, 'binary').toString('base64');
  return `data:image/png;base64,${base64Image}`;
}

export async function POST(request: NextRequest) {
  try {
    const { prompt, provider } = await request.json();

    if (!prompt || prompt.trim() === '') {
      return NextResponse.json(
        { error: "Prompt is required and cannot be empty" },
        { status: 400 }
      );
    }

    if (!provider || !['openai', 'huggingface'].includes(provider)) {
      return NextResponse.json(
        { error: `Valid provider (openai or huggingface) is required. Received: ${provider}` },
        { status: 400 }
      );
    }

    let imageData: string;

    switch (provider as Provider) {
      case 'openai':
        imageData = await generateWithOpenAI(prompt);
        break;
      case 'huggingface':
        imageData = await generateWithHuggingFace(prompt);
        break;
      default:
        return NextResponse.json(
          { error: "Invalid provider" },
          { status: 400 }
        );
    }

    return NextResponse.json({ imageData });

  } catch (error) {
    console.error('Error generating image:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to generate image"
      },
      { status: 500 }
    );
  }
}

