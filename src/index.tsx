import { createCliRenderer, InputRenderable } from "@opentui/core";
import { createRoot, useKeyboard } from "@opentui/react";
import { useRef, useState } from "react";
import { AiResponse, memory } from "../utils/ai";
import { bashTool } from "../utils/tools";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function App() {
  const [contents, setContents] = useState("");
  const inputRef = useRef<InputRenderable>(null);

  const getAiResponse = async (initialPrompt: string) => {
    
    let keepGoing = true;
    memory.value = [
      {
        role: "user",
        parts: [{ text: initialPrompt }]
      }
    ];

    try {
      while (keepGoing) {
        setContents("Thinking...");
        const response = await AiResponse();
        
        const candidate = response?.candidates?.[0];
        if (!candidate) {
          setContents("No response from AI");
          break;
        }

        // Push model turn to memory
        memory.value.push(candidate.content);

        // Check for functionCalls
        if (response.functionCalls && response.functionCalls.length > 0) {
          const functionCall = response.functionCalls[0];
          
          if (functionCall.name === "run_bash_command") {
            const command = functionCall.args.command;
            setContents("Agent wants to run command:\n" + command);
            await sleep(2000); // sim delay
            
            setContents("Executing: " + command + " ...");
            const toolResult = bashTool(command);
            await sleep(500); 
            
            setContents(`Tool Output:\n${toolResult.content}`);
            
            // Push FunctionResponse to memory
            memory.value.push({
              role: "user",
              parts: [{
                functionResponse: {
                  name: functionCall.name,
                  response: { output: toolResult.content }
                }
              }]
            });
            await sleep(1500); 
            
          } else if (functionCall.name === "complete_task") {
            const summary = functionCall.args.summary;
            setContents("Task Completed:\n" + summary);
            keepGoing = false;
          } else {
            setContents(`Unknown function call: ${functionCall.name}`);
            keepGoing = false;
          }
        } else {
          // Fallback if model responded with text only
          const text = response.text;
          setContents(text || "No text output");
          keepGoing = false;
        }
      }
    } catch (err) {
      setContents("System Error: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  useKeyboard((e) => {
    if (e.name === "return") {
      if (inputRef.current?.value) {
        getAiResponse(inputRef.current.value);
        inputRef.current.value = "";
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  return (
    <box alignItems="center" justifyContent="center" flexGrow={1}>
      <box justifyContent="center" alignItems="center">
        <ascii-font font="tiny" text="BLOOPY " marginBottom={4} color={"#D30062"} />
        <box marginY={4} paddingBottom={1} width={"100%"} justifyContent="center" alignItems="flex-end">
          <text>{contents}</text>
        </box>
        <input paddingTop={2} width={50} backgroundColor="#272727" textColor="white" cursorColor="#00B600" placeholder="Ask something..." ref={inputRef} />
      </box>
    </box>
  );
}

const renderer = await createCliRenderer();
createRoot(renderer).render(<App />);
