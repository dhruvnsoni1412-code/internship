"""
Application-wide logger with daily rotating file handler.

Each day a new log file is created inside the `logs/` directory
(configurable via LOG_DIR in settings).  Format:

    logs/app_2026-03-15.log
    logs/app_2026-03-16.log
    ...
"""

import logging
import os
from logging.handlers import TimedRotatingFileHandler

from config.settings import get_settings

_CONFIGURED = False


def setup_logging() -> None:
    """Configure the root logger with console + daily-rotating file handlers."""
    global _CONFIGURED
    if _CONFIGURED:
        return

    settings = get_settings()
    log_dir = settings.LOG_DIR

    # Ensure logs directory exists
    os.makedirs(log_dir, exist_ok=True)

    log_format = (
        "%(asctime)s | %(levelname)-8s | %(name)s:%(lineno)d | %(message)s"
    )
    date_format = "%Y-%m-%d %H:%M:%S"

    formatter = logging.Formatter(log_format, datefmt=date_format)

    # ── File handler (daily rotation at midnight) ─────────────
    file_handler = TimedRotatingFileHandler(
        filename=os.path.join(log_dir, "app.log"),
        when="midnight",
        interval=1,
        backupCount=30,  # keep 30 days of logs
        encoding="utf-8",
    )
    file_handler.suffix = "%Y-%m-%d.log"
    file_handler.setLevel(getattr(logging, settings.LOG_LEVEL, logging.INFO))
    file_handler.setFormatter(formatter)

    # ── Console handler ───────────────────────────────────────
    console_handler = logging.StreamHandler()
    console_handler.setLevel(getattr(logging, settings.LOG_LEVEL, logging.INFO))
    console_handler.setFormatter(formatter)

    # ── Root logger ───────────────────────────────────────────
    root_logger = logging.getLogger()
    root_logger.setLevel(logging.DEBUG)
    root_logger.addHandler(file_handler)
    root_logger.addHandler(console_handler)

    _CONFIGURED = True
    logging.info("Logging configured — log dir: %s", log_dir)
