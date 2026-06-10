import { log } from "./logger";
import { SystemPrompt } from "./prompts";
import { GoogleGenAI, Type } from "@google/genai";
import type {Content} from "@google/genai"

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const models = {
  m1: "gemini-2.5-flash",
  m2: "gemini-2.5-pro",
  m3: "gemini-3.1-flash-lite",
};

export let memory = { value: [] as Content[] };

const runBashCommandDeclaration = {
  name: "run_bash_command",
  description:
    "Executes a bash/shell command inside the project directory on the host machine.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      command: {
        type: Type.STRING,
        description:
          'The exact shell command to run (e.g. dir, node -e "...", tsc, etc.)',
      },
    },
    required: ["command"],
  },
};

const completeTaskDeclaration = {
  name: "complete_task",
  description:
    "Signals that the task has been successfully completed, providing a final summary of all changes.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      summary: {
        type: Type.STRING,
        description:
          "A detailed summary of the work done, files created/modified, and next steps.",
      },
    },
    required: ["summary"],
  },
};

export const AiResponse = async (): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: models.m3,
      contents: memory.value,
      config: {
        systemInstruction: SystemPrompt,
        temperature: 0.7,
        tools: [
          {
            functionDeclarations: [
              runBashCommandDeclaration,
              completeTaskDeclaration,
            ],
          },
        ],
      },
    });
    return response;
  } catch (error) {
    console.error("Error in AiResponse:", error);
    throw error;
  }
};

// Deprecated since we are using native tool calls
export const parseResponse = (response: string) => {
  const bashMatch = response.match(/<bash>(.*?)<\/bash>/s);
  const completedMatch = response.match(/<completed>(.*?)<\/completed>/s);

  if (bashMatch) {
    return {
      type: "bash",
      content: bashMatch[1]?.trim() ?? "",
    };
  }

  if (completedMatch) {
    return {
      type: "completed",
      content: completedMatch[1]?.trim() ?? "",
    };
  }

  return {
    type: "text",
    content: response.trim(),
  };
};

// import { Groq } from 'groq-sdk';
//
// const groq = new Groq({
//   apiKey: process.env.GROQ_API_KEY
// });
//
// export const AiResponse = async (prompt: string): Promise<string> => {
//
//     const chatCompletion = await groq.chat.completions.create({
//       messages: [
//         {
//           role: "system",
//           content: SystemPrompt
//         },
//         {
//           role: "user",
//           content: prompt,
//         }
//       ],
//       model: "openai/gpt-oss-120b",
//       temperature: 0.7,
//       max_completion_tokens: 8192,
//       stream: false,
//     });
//
//     return chatCompletion.choices[0]?.message?.content || "";
//
// };
