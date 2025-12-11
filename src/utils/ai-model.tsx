// utils/ai-model.tsx
import { GeneratePromptResponse } from "@/types";

export async function getImagePrompt(userPrompt: string): Promise<GeneratePromptResponse> {
  try {
    const response = await fetch('/api/generate-prompt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userPrompt }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate prompt');
    }

    const data = await response.json();
    return {
      prompt: data.prompt,
      error: data.error
    };
  } catch (error) {
    console.error("Error generating prompt:", error);
    return {
      prompt: "",
      error: error instanceof Error ? error.message : "Unknown error occurred"
    };
  }
}