import logging
import os
from logging.handlers import RotatingFileHandler

def setup_logging():
    """Sets up the logging configuration for the application."""
    log_dir = os.path.join(os.getcwd(), "backend", "logs")
    if not os.path.exists(log_dir):
        os.makedirs(log_dir)

    app_log = os.path.join(log_dir, "app.log")
    error_log = os.path.join(log_dir, "error.log")

    # Formatter
    formatter = logging.Formatter(
        "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    )

    # Handlers
    app_handler = RotatingFileHandler(app_log, maxBytes=10*1024*1024, backupCount=5)
    app_handler.setFormatter(formatter)
    app_handler.setLevel(logging.INFO)

    error_handler = RotatingFileHandler(error_log, maxBytes=10*1024*1024, backupCount=5)
    error_handler.setFormatter(formatter)
    error_handler.setLevel(logging.ERROR)

    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)
    console_handler.setLevel(logging.INFO)

    # Root Logger
    root_logger = logging.getLogger()
    root_logger.setLevel(logging.INFO)
    root_logger.addHandler(app_handler)
    root_logger.addHandler(error_handler)
    root_logger.addHandler(console_handler)

    # Disable propagation for some noisy libraries if needed
    logging.getLogger("uvicorn.access").propagate = False
