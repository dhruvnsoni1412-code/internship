import os
from supabase import create_client
from dotenv import load_dotenv

# Load .env from backend directory
load_dotenv('backend/.env')

url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_KEY")

supabase = create_client(url, key)

def check_tables():
    print("Checking tables...")
    try:
        # Check categories
        res_cat = supabase.table("categories").select("*").execute()
        print(f"Categories ({len(res_cat.data)}):")
        for cat in res_cat.data:
            print(f"  - {cat}")
            
        # Check jewellery_items
        res_items = supabase.table("jewellery_items").select("*").execute()
        print(f"Jewellery Items ({len(res_items.data)}):")
        for item in res_items.data:
            print(f"  - {item}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_tables()
