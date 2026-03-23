import argparse
import sys

from plcagent.config import load_settings
from plcagent.forum_client import GongkongForumClient


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Draft a gongkong forum reply")
    parser.add_argument(
        "--submit",
        action="store_true",
        help="Submit the reply after drafting it",
    )
    parser.add_argument("thread_url", help="Target thread URL")
    parser.add_argument("content", help="Reply content")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    try:
        settings = load_settings()
    except ValueError as exc:
        print(exc)
        sys.exit(1)

    client = GongkongForumClient(settings)
    result = client.draft_reply(args.thread_url, args.content, submit=args.submit)

    print("PLCagent draft flow completed.")
    print(f"Using account: {settings.username}")
    print(f"Drafted: {result.drafted}")
    print(f"Login attempted: {result.login_attempted}")
    print(f"Submitted: {result.submitted}")
    print(f"Final URL: {result.final_url}")
    print(f"Screenshot: {result.screenshot_path}")


if __name__ == "__main__":
    main()
