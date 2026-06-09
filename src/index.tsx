import { createCliRenderer, InputRenderable } from "@opentui/core";
import { createRoot, useKeyboard } from "@opentui/react";
import { useRef, useState } from "react";
import { AiResponse, parseResponse } from "../utils/ai";
import { bashTool } from "../utils/tools";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function App() {
  const [contents, setContents] = useState("");
  const inputRef = useRef<InputRenderable>(null);

  const getAiResponse = async (initialPrompt: string) => {
    let currentPrompt = initialPrompt;
    let keepGoing = true;

    try {
      while (keepGoing) {
        setContents("Thinking...");
        const res = await AiResponse(currentPrompt);
        if (!res) {
          setContents("No response from AI");
          break;
        }

        if (res.startsWith("Error:")) {
          setContents(res);
          break;
        }
        
        setContents(res);
        currentPrompt = currentPrompt + "\n\nAgent response: " + res;

        const parsed = parseResponse(res);
        if (parsed.type === "bash") {
          setContents("Agent wants to run command:\n" + parsed.content);
          await sleep(2000); // sim delay
          
          setContents("Executing: " + parsed.content + " ...");
          const toolResult = bashTool(parsed.content);
          await sleep(500); 
          
          setContents(`Tool Output:\n${toolResult.content}`);
          await sleep(2500); 
          
          const exitCode = toolResult.type === "error" ? 1 : 0;
          const toolMessage = `\n\n<result>\n${toolResult.content}\nexit_code: ${exitCode}\n</result>`;
          
          currentPrompt = currentPrompt + toolMessage;
        } else if (parsed.type === "completed") {
          setContents("Task Completed:\n" + parsed.content);
          keepGoing = false;
        } else {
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
