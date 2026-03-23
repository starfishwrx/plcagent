import os
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    username: str
    password: str
    headless: bool
    artifacts_dir: Path


def load_dotenv(dotenv_path: Path) -> None:
    if not dotenv_path.exists():
        return

    for raw_line in dotenv_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def _parse_bool(value: str) -> bool:
    return value.strip().lower() in {"1", "true", "yes", "on"}


def load_settings() -> Settings:
    dotenv_path = Path(".env")
    load_dotenv(dotenv_path)

    username = os.getenv("GONGKONG_USERNAME", "").strip()
    password = os.getenv("GONGKONG_PASSWORD", "").strip()
    headless = _parse_bool(os.getenv("HEADLESS", "false"))
    artifacts_dir = Path(os.getenv("ARTIFACTS_DIR", "artifacts"))

    missing = []
    if not username:
        missing.append("GONGKONG_USERNAME")
    if not password:
        missing.append("GONGKONG_PASSWORD")

    if missing:
        vars_text = ", ".join(missing)
        raise ValueError(
            "Missing required environment variables: "
            f"{vars_text}\n"
            f"Create {dotenv_path.resolve()} with:\n"
            "GONGKONG_USERNAME=your_username\n"
            "GONGKONG_PASSWORD=your_password\n"
            "HEADLESS=false\n"
            "ARTIFACTS_DIR=./artifacts"
        )

    return Settings(
        username=username,
        password=password,
        headless=headless,
        artifacts_dir=artifacts_dir,
    )
