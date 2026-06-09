import { SystemPrompt } from './prompts';
import { GoogleGenAI } from '@google/genai';

/*
import { Groq } from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

export const AiResponse = async (prompt: string): Promise<string> => {
  
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: SystemPrompt
        },
        {
          role: "user",
          content: prompt,
        }
      ],
      model: "openai/gpt-oss-120b",
      temperature: 0.7,
      max_completion_tokens: 8192,
      stream: false,
    });

    return chatCompletion.choices[0]?.message?.content || "";
  
};
*/

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export const AiResponse = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt,
      config: {
        systemInstruction: SystemPrompt,
      }
    });

    return response.text ?? "";
  } catch (error) {
    console.error("Error in AiResponse:", error);
    return `Error: ${error instanceof Error ? error.message : String(error)}`;
  }
};


export const parseResponse = (response: string) => {
    const bashMatch = response.match(/<bash>(.*?)<\/bash>/s);
    const completedMatch = response.match(/<completed>(.*?)<\/completed>/s);

    if (bashMatch) {
        return {
            type: "bash",
            content: bashMatch[1]?.trim() ?? ""
        };
    }

    if (completedMatch) {
        return {
            type: "completed",
            content: completedMatch[1]?.trim() ?? ""
        };
    }

    return {
        type: "text",
        content: response.trim()
    };
}

