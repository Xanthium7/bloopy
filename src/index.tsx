import { createCliRenderer, TextAttributes, InputRenderable } from "@opentui/core";
import { createRoot, useKeyboard } from "@opentui/react";
import { useRef, useState } from "react";
import { AiResponse } from "../utils/ai";

function App() {

  const [count, setCount] = useState(0);
  const inputRef = useRef<InputRenderable>(null);
  const [contents, setContents] = useState("")

  
  const getAiResponse = async (prompt: string) => {
    const res = await AiResponse(prompt)
    if (!res){
      setContents("No response from AI")
      return 
    }
    setContents(res)
    
  }
    

  useKeyboard((e) => {
    if (e.name === "k"){
      setCount((prev) => prev + 1)
      e.preventDefault();
      e.stopPropagation()
    }

    if (e.name === "j"){
      setCount((prev) => prev - 1)
      e.preventDefault();
      e.stopPropagation()
    }

    if(e.name === "return"){
      if(inputRef.current?.value){
        getAiResponse(inputRef.current.value)
        inputRef.current.value = ""
        e.preventDefault()
        e.stopPropagation()
      }
    }

  })
  
  return (
    <box alignItems="center" justifyContent="center" flexGrow={1}>
      <box justifyContent="center" alignItems="center">
        <ascii-font font="tiny" text="Count shi" />
        <box  paddingY={2}  width={"100%"} justifyContent="center" alignItems="flex-end"  ><text>{count}</text></box>
        <box  paddingBottom={1}  width={"100%"} justifyContent="center" alignItems="flex-end"  ><text>{contents}</text></box>

        <input paddingTop={2} width={50} backgroundColor="#272727" textColor="white"  cursorColor="#00B600" placeholder="Ask something..."  ref={inputRef} />
      </box> 
    </box>
  );
}

const renderer = await createCliRenderer();
createRoot(renderer).render(<App />);
