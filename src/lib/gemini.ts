import { type Type } from '@google/genai';

export interface GeminiParams {
  prompt: string | any;
  systemInstruction?: string;
  responseMimeType?: 'application/json' | 'text/plain';
  responseSchema?: {
    type: Type;
    properties?: Record<string, any>;
    required?: string[];
    items?: any;
    description?: string;
  };
}

export async function generateWithGemini(params: GeminiParams) {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate content');
  }

  const data = await response.json();
  try {
    return params.responseMimeType === 'application/json' 
      ? JSON.parse(data.text) 
      : data.text;
  } catch (e) {
    return data.text;
  }
}
