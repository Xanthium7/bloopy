import fs from "fs";

export function log(...args: any[]) {
  fs.appendFileSync("debug.txt", args.map(String).join(" ") + "\n");
}
