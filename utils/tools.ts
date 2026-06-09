import { execSync } from 'child_process';

export const bashTool = (command: string) => {
  try {
    const result = execSync(command, {
      encoding: "utf-8",
      stdio: "pipe"
    });
    return {
      type: "result",
      content: result
    };
  } catch (error) {
    return {
      type: "error",
      content: error instanceof Error ? error.message : String(error)
    };
  }
}
  