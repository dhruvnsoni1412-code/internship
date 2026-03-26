import os
from supabase import create_client
from dotenv import load_dotenv
import json

load_dotenv('backend/.env')

url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_KEY")

supabase = create_client(url, key)

def dump_info():
    print("--- Categories ---")
    res_cat = supabase.table("categories").select("id, name").execute()
    print(json.dumps(res_cat.data, indent=2))
    
    print("\n--- Jewellery Items Sample ---")
    res_items = supabase.table("jewellery_items").select("*").limit(1).execute()
    if res_items.data:
        print(json.dumps(res_items.data[0], indent=2))
    else:
        print("No items found.")

if __name__ == "__main__":
    dump_info()
