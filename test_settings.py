import sys
import os
sys.path.append(os.path.join(os.getcwd(), "backend"))
from config.settings import get_settings
try:
    settings = get_settings()
    print("Settings loaded successfully")
except Exception as e:
    print(f"Error loading settings: {e}")
    import traceback
    traceback.print_exc()
