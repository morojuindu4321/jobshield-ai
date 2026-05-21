import { GoogleGenAI } from '@google/genai';
import type { Request, Response } from 'express';

export default async function handler(req: Request, res: Response) {
  // Only allow POST requests for this endpoint
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST instead.' });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(400).json({
        error: 'GEMINI_API_KEY environment variable is not defined. Please configure it under Environmental Variables in your Vercel Project Dashboard.'
      });
    }

    const { prompt, systemInstruction, responseSchema, model, fileContent } = req.body;

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    const selectedModel = model || 'gemini-3.5-flash';

    const config: any = {};
    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }
    if (responseSchema) {
      config.responseMimeType = 'application/json';
      config.responseSchema = responseSchema;
    }

    let contents: any;
    if (fileContent && fileContent.data && fileContent.mimeType) {
      const filePart = {
        inlineData: {
          mimeType: fileContent.mimeType,
          data: fileContent.data,
        }
      };
      const textPart = {
        text: prompt || 'Analyze this uploaded item for recruitment authentication.'
      };
      contents = { parts: [filePart, textPart] };
    } else {
      contents = prompt;
    }

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config,
    });

    return res.json({ text: response.text });
  } catch (err: any) {
    console.error('Gemini API Error on Vercel:', err);
    return res.status(500).json({ error: err.message || 'An error occurred during Gemini processing.' });
  }
}
