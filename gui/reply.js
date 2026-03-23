#!/usr/bin/env node
import { runReplyFlow } from "./lib/reply-flow.js";

function parseArgs(argv) {
  const args = [...argv];
  const options = {
    submit: false,
    headless: false,
    keepBrowserOpen: false,
  };

  while (args.length > 0) {
    const token = args[0];
    if (!token.startsWith("--")) {
      break;
    }

    args.shift();

    if (token === "--submit") {
      options.submit = true;
      continue;
    }

    if (token === "--headless") {
      options.headless = true;
      continue;
    }

    if (token === "--keep-open") {
      options.keepBrowserOpen = true;
      continue;
    }

    if (token === "--post") {
      options.postId = args.shift() || "";
      continue;
    }

    if (token === "--content") {
      options.content = args.shift() || "";
      continue;
    }

    if (token === "--username") {
      options.username = args.shift() || "";
      continue;
    }

    if (token === "--password") {
      options.password = args.shift() || "";
      continue;
    }

    throw new Error(`Unknown option: ${token}`);
  }

  if (!options.postId && args[0]) {
    options.postId = args.shift();
  }

  if (!options.content && args[0]) {
    options.content = args.join(" ");
  }

  return options;
}

function printHelp() {
  console.log(`Usage:
  node reply.js --post 507427 --content "你好，这里是回复内容"
  node reply.js 507427 "你好，这里是回复内容"

Options:
  --submit        Submit after filling the editor
  --headless      Run the browser headless
  --keep-open     Keep the browser open for manual inspection
  --username xxx  Override GONGKONG_USERNAME/GKONG_USERNAME
  --password xxx  Override GONGKONG_PASSWORD/GKONG_PASSWORD
`);
}

async function main() {
  if (process.argv.includes("--help") || process.argv.includes("-h")) {
    printHelp();
    return;
  }

  const options = parseArgs(process.argv.slice(2));
  const result = await runReplyFlow({
    ...options,
    onLog: (line) => console.log(line),
  });

  if (!result.ok) {
    process.exitCode = 1;
  }

  console.log(
    JSON.stringify(
      {
        ok: result.ok,
        submitted: result.submitted,
        finalUrl: result.finalUrl,
        screenshots: result.screenshots,
        error: result.error || null,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
