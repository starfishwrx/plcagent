import { mkdir } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { chromium } from "playwright";

const DEFAULTS = {
  forumUrl: "https://bbs.gkong.com",
  loginUrl: "https://www.gkong.com/passport/login.aspx",
  outputDir: "artifacts",
  usernameId: "ctl00_ContentPlaceHolder1_UserLogin1_TextBoxUserName",
  passwordId: "ctl00_ContentPlaceHolder1_UserLogin1_TextBoxPassword",
  loginButtonId: "ctl00_ContentPlaceHolder1_UserLogin1_ImageButton1",
  submit: false,
  headless: false,
  keepBrowserOpen: false,
};

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

function createLogger(onLog) {
  const logs = [];
  return {
    logs,
    log(message) {
      const line = `[gkong-forum] ${message}`;
      logs.push(line);
      if (onLog) {
        onLog(line);
      }
    },
  };
}

function getCredential(inputValue, envNames) {
  if (inputValue && String(inputValue).trim()) {
    return String(inputValue).trim();
  }

  for (const envName of envNames) {
    const value = process.env[envName];
    if (value && value.trim()) {
      return value.trim();
    }
  }

  return "";
}

function normalisePostId(postId) {
  return String(postId || "").trim();
}

function buildReplyUrls(postId, forumUrl) {
  return {
    threadUrl: `${forumUrl}/archive.aspx?id=${postId}`,
  };
}

async function saveScreenshot(page, outputDir, label, screenshots) {
  const filePath = resolve(outputDir, `${timestamp()}-${label}.png`);
  await page.screenshot({ path: filePath, fullPage: true }).catch(() => {});
  screenshots.push(filePath);
  return filePath;
}

async function openReplyEditor(page, forumUrl, postId, logger) {
  logger.log("Step 3/5: locating the reply editor.");

  try {
    await page.locator("#rpLnk").click({ timeout: 5000 });
    await page.waitForTimeout(3000);
  } catch {
    logger.log("Reply button click failed, retrying with in-page JavaScript.");
    await page.evaluate(() => document.getElementById("rpLnk")?.click());
    await page.waitForTimeout(3000);
  }

  const frames = await page.$$eval("iframe", (elements) =>
    elements.map((element) => ({
      id: element.id,
      src: element.getAttribute("src") || "",
    })),
  );

  logger.log(`Detected ${frames.length} iframe(s).`);

  const replyFrame = frames.find((frame) => frame.id === "rpWindow" && frame.src);
  if (replyFrame) {
    const match = replyFrame.src.match(/id=(\d+)/);
    if (match) {
      return `${forumUrl}/mimiRepay.aspx?method=repay&id=${match[1]}`;
    }
  }

  logger.log("Falling back to the generic reply URL.");
  return `${forumUrl}/Newcontent.aspx?boardId=9&replyId=${postId}`;
}

async function fillReplyContent(page, content, logger) {
  logger.log("Step 4/5: filling reply content.");

  const primaryEditor = page.locator("textarea#Content, #Content").first();
  if ((await primaryEditor.count()) > 0) {
    await primaryEditor.fill(content);
    return "textarea#Content";
  }

  const textareas = page.locator("textarea");
  const textareaCount = await textareas.count();
  if (textareaCount === 0) {
    throw new Error("No reply textarea was found on the editor page.");
  }

  await textareas.first().fill(content);
  return "textarea:first-of-type";
}

async function submitReply(page, logger) {
  logger.log("Step 5/5: submitting the reply.");

  const submitButton = page
    .locator(
      "#btnSubmit, #ContentPlaceHolder_btnSubmit, button[type='submit'], input[type='submit']",
    )
    .first();

  if ((await submitButton.count()) > 0) {
    await submitButton.click();
    return "submit-button";
  }

  const submitted = await page.evaluate(() => {
    const form = document.querySelector("form");
    if (!form) {
      return false;
    }

    form.submit();
    return true;
  });

  if (!submitted) {
    throw new Error("A submit button or form was not found.");
  }

  return "form.submit()";
}

function validateInput(options) {
  if (!options.postId) {
    throw new Error("postId is required.");
  }

  if (!options.content) {
    throw new Error("content is required.");
  }

  if (!options.username || !options.password) {
    throw new Error(
      "Missing forum credentials. Provide username/password in the form or set GONGKONG_USERNAME/GONGKONG_PASSWORD.",
    );
  }
}

export async function runReplyFlow(input = {}) {
  const options = {
    ...DEFAULTS,
    ...input,
    postId: normalisePostId(input.postId),
    content: String(input.content || "").trim(),
    username: getCredential(input.username, [
      "GONGKONG_USERNAME",
      "GKONG_USERNAME",
    ]),
    password: getCredential(input.password, [
      "GONGKONG_PASSWORD",
      "GKONG_PASSWORD",
    ]),
  };

  validateInput(options);

  const { log, logs } = createLogger(input.onLog);
  const screenshots = [];
  const { threadUrl } = buildReplyUrls(options.postId, options.forumUrl);

  await mkdir(options.outputDir, { recursive: true });

  log(`Account: ${options.username}`);
  log(`Target thread: ${threadUrl}`);
  log(`Submit mode: ${options.submit ? "enabled" : "draft only"}`);

  const browser = await chromium.launch({ headless: options.headless });
  const context = await browser.newContext();
  const page = await context.newPage();

  let result;

  try {
    log("Step 1/5: logging in.");
    await page.goto(options.loginUrl, {
      timeout: 60000,
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(2000);

    await page.fill(`#${options.usernameId}`, options.username);
    await page.fill(`#${options.passwordId}`, options.password);
    await page.click(`#${options.loginButtonId}`);
    await page.waitForTimeout(6000);

    log(`Logged in URL: ${page.url()}`);

    log("Step 2/5: opening the target thread.");
    await page.goto(threadUrl, {
      timeout: 60000,
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(6000);
    log(`Thread URL: ${page.url()}`);

    const editorUrl = await openReplyEditor(
      page,
      options.forumUrl,
      options.postId,
      { log },
    );
    log(`Opening editor: ${editorUrl}`);
    await page.goto(editorUrl, {
      timeout: 60000,
      waitUntil: "domcontentloaded",
    });
    await page.waitForTimeout(4000);

    const editorSelector = await fillReplyContent(page, options.content, { log });
    const draftScreenshot = await saveScreenshot(
      page,
      options.outputDir,
      "reply-filled",
      screenshots,
    );
    log(`Draft filled with selector ${editorSelector}.`);
    log(`Draft screenshot: ${basename(draftScreenshot)}`);

    let submitted = false;
    let submitMethod = "not-requested";

    if (options.submit) {
      submitMethod = await submitReply(page, { log });
      submitted = true;
      await page.waitForTimeout(5000);
      const submitScreenshot = await saveScreenshot(
        page,
        options.outputDir,
        "reply-submitted",
        screenshots,
      );
      log(`Submit method: ${submitMethod}.`);
      log(`Submit screenshot: ${basename(submitScreenshot)}`);
    }

    result = {
      ok: true,
      submitted,
      submitMethod,
      threadUrl,
      finalUrl: page.url(),
      logs,
      screenshots,
    };
  } catch (error) {
    const errorScreenshot = await saveScreenshot(
      page,
      options.outputDir,
      "error",
      screenshots,
    );
    log(`Error: ${error.message}`);
    log(`Error screenshot: ${basename(errorScreenshot)}`);

    result = {
      ok: false,
      submitted: false,
      submitMethod: "failed",
      threadUrl,
      finalUrl: page.url(),
      logs,
      screenshots,
      error: error.message,
    };
  } finally {
    if (!options.keepBrowserOpen) {
      await context.close().catch(() => {});
      await browser.close().catch(() => {});
    } else {
      log("KEEP_BROWSER_OPEN is enabled; browser left open for manual inspection.");
    }
  }

  return result;
}
