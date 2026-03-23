import express from "express";
import { basename, resolve } from "node:path";
import { runReplyFlow } from "./lib/reply-flow.js";

const app = express();
const port = Number(process.env.PORT || 3000);
let activeRun = false;

app.use(express.json({ limit: "1mb" }));
app.use("/artifacts", express.static(resolve("artifacts")));
app.use(express.static(resolve("public")));

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    activeRun,
  });
});

app.post("/api/run", async (request, response) => {
  if (activeRun) {
    response.status(409).json({
      ok: false,
      error: "Another run is already in progress.",
    });
    return;
  }

  activeRun = true;

  try {
    const result = await runReplyFlow({
      username: request.body.username,
      password: request.body.password,
      postId: request.body.postId,
      content: request.body.content,
      submit: Boolean(request.body.submit),
      headless: Boolean(request.body.headless),
      keepBrowserOpen: false,
    });

    response.status(result.ok ? 200 : 500).json({
      ...result,
      screenshots: result.screenshots.map((filePath) => ({
        name: basename(filePath),
        url: `/artifacts/${basename(filePath)}`,
      })),
    });
  } finally {
    activeRun = false;
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`PLCagent local GUI is running at http://127.0.0.1:${port}`);
});
