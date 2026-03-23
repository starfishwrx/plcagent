from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from urllib.parse import quote

from playwright.sync_api import Locator, Page, TimeoutError as PlaywrightTimeoutError
from playwright.sync_api import sync_playwright

from plcagent.config import Settings


LOGIN_URL_TEMPLATE = "https://passport.gongkong.com/?loginFrom=7&returnurl={return_url}"


@dataclass(frozen=True)
class ReplyResult:
    final_url: str
    screenshot_path: Path
    drafted: bool
    login_attempted: bool
    submitted: bool


class GongkongForumClient:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def draft_reply(
        self, thread_url: str, content: str, submit: bool = False
    ) -> ReplyResult:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=self.settings.headless)
            try:
                page = browser.new_page(viewport={"width": 1440, "height": 1600})
                page.goto(thread_url, wait_until="domcontentloaded")
                login_attempted = False

                if self._needs_login(page) or self._reply_requires_login(page):
                    login_attempted = True
                    self._login(page, thread_url)
                    page.goto(thread_url, wait_until="domcontentloaded")

                editor = self._locate_reply_editor(page)
                editor.scroll_into_view_if_needed()
                self._fill_reply_editor(page, editor, content)

                submitted = False
                screenshot_name = "reply_draft.png"
                if submit:
                    self._submit_reply(page)
                    submitted = True
                    screenshot_name = "reply_submitted.png"

                screenshot_path = self._save_screenshot(page, screenshot_name)

                return ReplyResult(
                    final_url=page.url,
                    screenshot_path=screenshot_path,
                    drafted=True,
                    login_attempted=login_attempted,
                    submitted=submitted,
                )
            finally:
                browser.close()

    def _needs_login(self, page: Page) -> bool:
        current_url = page.url.lower()
        if "passport.gongkong.com" in current_url:
            return True

        if page.locator("#gk_UserName").count() > 0:
            return True

        return False

    def _login(self, page: Page, return_url: str) -> None:
        encoded_return_url = quote(return_url, safe="")
        login_url = LOGIN_URL_TEMPLATE.format(return_url=encoded_return_url)

        page.goto(login_url, wait_until="domcontentloaded")
        page.locator("#gk_UserName").fill(self.settings.username)
        page.locator("#gk_password").fill(self.settings.password)

        agreement = page.locator("#chkAgreement")
        if agreement.count() > 0 and not agreement.is_checked():
            agreement.check(force=True)

        page.locator("#btnLogon").click()

        try:
            page.wait_for_url(
                lambda url: "passport.gongkong.com" not in url, timeout=15000
            )
        except PlaywrightTimeoutError as exc:
            screenshot_path = self._save_screenshot(page, "login_failed.png")
            raise RuntimeError(
                f"Login did not complete. See screenshot: {screenshot_path}"
            ) from exc

    def _reply_requires_login(self, page: Page) -> bool:
        try:
            editor_body = (
                page.frame_locator("iframe#reply")
                .frame_locator("iframe#ueditor_0")
                .locator("body")
            )
            if editor_body.count() == 0:
                return False

            html = editor_body.evaluate("el => el.innerHTML")
            return "登录" in html or "logon" in html.lower()
        except Exception:
            return False

    def _locate_reply_editor(self, page: Page) -> Locator:
        candidates = [
            page.frame_locator("iframe#reply")
            .frame_locator("iframe#ueditor_0")
            .locator("body"),
            page.locator("textarea.self-text:visible").first,
            page.locator("textarea.rel-text:visible").first,
            page.locator("textarea:visible").first,
        ]

        for candidate in candidates:
            try:
                if candidate.count() > 0:
                    candidate.wait_for(timeout=5000)
                    return candidate
            except PlaywrightTimeoutError:
                continue

        screenshot_path = self._save_screenshot(page, "reply_editor_not_found.png")
        raise RuntimeError(f"Reply editor not found. See screenshot: {screenshot_path}")

    def _fill_reply_editor(self, page: Page, editor: Locator, content: str) -> None:
        tag_name = editor.evaluate("el => el.tagName.toLowerCase()")
        if tag_name == "textarea":
            editor.fill(content)
            return

        content_html = self._content_to_html(content)
        editor.click()
        editor.evaluate(
            """
            (el, html) => {
                el.innerHTML = html;
            }
            """,
            content_html,
        )

        reply_frame = page.frame(name="reply") or page.frame(
            url=lambda url: "CreateReply" in url
        )
        if reply_frame is not None:
            reply_frame.locator("textarea[name='Content']").evaluate(
                "(el, html) => { el.value = html; }",
                content_html,
            )

    def _submit_reply(self, page: Page) -> None:
        reply_frame = page.frame(name="reply") or page.frame(
            url=lambda url: "CreateReply" in url
        )
        if reply_frame is None:
            screenshot_path = self._save_screenshot(
                page, "reply_submit_frame_not_found.png"
            )
            raise RuntimeError(
                f"Reply submit frame not found. See screenshot: {screenshot_path}"
            )

        submit_button = reply_frame.locator("#submit")
        if submit_button.count() == 0:
            screenshot_path = self._save_screenshot(
                page, "reply_submit_button_not_found.png"
            )
            raise RuntimeError(
                f"Reply submit button not found. See screenshot: {screenshot_path}"
            )

        submit_button.click()
        page.wait_for_timeout(3000)

    def _content_to_html(self, content: str) -> str:
        lines = [line.strip() for line in content.splitlines()]
        paragraphs = [line for line in lines if line]
        if not paragraphs:
            return "<p></p>"

        return "".join(f"<p>{self._escape_html(line)}</p>" for line in paragraphs)

    def _escape_html(self, value: str) -> str:
        return (
            value.replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;")
            .replace("'", "&#39;")
        )

    def _save_screenshot(self, page: Page, filename: str) -> Path:
        self.settings.artifacts_dir.mkdir(parents=True, exist_ok=True)
        screenshot_path = self.settings.artifacts_dir / filename
        page.screenshot(path=str(screenshot_path), full_page=True)
        return screenshot_path
