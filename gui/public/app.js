const form = document.querySelector("#reply-form");
const statusNode = document.querySelector("#status");
const summaryNode = document.querySelector("#summary");
const logsNode = document.querySelector("#logs");
const screenshotsNode = document.querySelector("#screenshots");
const submitButton = document.querySelector("#submit-button");

function setBusy(isBusy) {
  submitButton.disabled = isBusy;
  submitButton.textContent = isBusy ? "执行中..." : "开始执行";
}

function renderScreenshots(items) {
  screenshotsNode.innerHTML = "";

  if (!items || items.length === 0) {
    return;
  }

  for (const item of items) {
    const card = document.createElement("a");
    card.className = "shot";
    card.href = item.url;
    card.target = "_blank";
    card.rel = "noreferrer";
    card.textContent = item.name;
    screenshotsNode.appendChild(card);
  }
}

function renderSummary(result) {
  if (!result) {
    summaryNode.textContent = "暂无执行结果。";
    return;
  }

  const pieces = [
    result.ok ? "执行成功" : "执行失败",
    `最终页面: ${result.finalUrl || "-"}`,
    `是否提交: ${result.submitted ? "是" : "否"}`,
  ];

  if (result.error) {
    pieces.push(`错误: ${result.error}`);
  }

  summaryNode.textContent = pieces.join(" | ");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setBusy(true);
  statusNode.textContent = "正在执行浏览器自动化，请等待本地 Chromium 完成操作。";
  logsNode.textContent = "任务启动中...";
  renderSummary(null);
  renderScreenshots([]);

  const payload = {
    username: document.querySelector("#username").value.trim(),
    password: document.querySelector("#password").value,
    postId: document.querySelector("#postId").value.trim(),
    content: document.querySelector("#content").value.trim(),
    submit: document.querySelector("#submit").checked,
    headless: document.querySelector("#headless").checked,
  };

  try {
    const response = await fetch("/api/run", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    renderSummary(result);
    renderScreenshots(result.screenshots);
    logsNode.textContent = (result.logs || []).join("\n");
    statusNode.textContent = result.ok
      ? "执行完成。"
      : "执行失败，请看日志和截图。";
  } catch (error) {
    renderSummary({
      ok: false,
      finalUrl: "-",
      submitted: false,
      error: error.message,
    });
    logsNode.textContent = error.stack || error.message;
    statusNode.textContent = "请求失败，本地服务可能未启动。";
  } finally {
    setBusy(false);
  }
});
