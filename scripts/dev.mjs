import { spawn } from "node:child_process";
import { resolve } from "node:path";

const next = spawn(
  process.execPath,
  [resolve("node_modules/next/dist/bin/next"), "dev"],
  { stdio: "inherit" },
);
const contact = spawn(
  process.execPath,
  ["--env-file=.env.local", resolve("server/contact.mjs")],
  { stdio: "inherit" },
);
const children = [next, contact];
let stopping = false;

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
}

for (const child of children) {
  child.on("error", () => stop(1));
  child.on("exit", (code) => {
    if (!stopping) stop(code ?? 1);
  });
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
