import sys
import os
sys.path.append(os.path.join(os.getcwd(), "backend"))
from config.settings import get_settings
import traceback

with open("error_log.txt", "w") as f:
    try:
        settings = get_settings()
        f.write("Settings loaded successfully\n")
    except Exception as e:
        f.write(f"Error loading settings: {e}\n")
        traceback.print_exc(file=f)
