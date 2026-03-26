import base64
import json
import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), "app"))

from app.analyzer import analyze_image

# Read a dummy image and convert to base64
try:
    with open("src/assets/logo.png", "rb") as f: # just some image to test
        img_b64 = base64.b64encode(f.read()).decode("utf-8")
    analyze_image(img_b64)
except Exception as e:
    print(f"Error during testing: {e}")
