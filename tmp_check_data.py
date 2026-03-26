import os
from supabase import create_client
from dotenv import load_dotenv
import json

# Try loading from backend/.env
# Absolute path to be safe
env_path = r'c:\Users\dhruv\Downloads\Project\face-gems-main (4)\face-gems-main\backend\.env'
load_dotenv(env_path)

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_KEY")

if not url or not key:
    print(f"Missing credentials in {env_path}")
    exit(1)

try:
    supabase = create_client(url, key)
    response = supabase.table("jewellery_items").select("*").limit(5).execute()
    print(json.dumps(response.data, indent=2))
except Exception as e:
    print(f"Error: {e}")
