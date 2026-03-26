import os
from dotenv import load_dotenv
from supabase import create_client
from collections import defaultdict

def check_duplicates():
    backend_dir = os.path.join(os.getcwd(), "backend")
    load_dotenv(os.path.join(backend_dir, ".env"))
    
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_KEY")
    supabase = create_client(url, key)
    
    response = supabase.table("jewellery_items").select("id, name, image_url, category_id, categories(name)").execute()
    items = response.data
    
    url_map = defaultdict(list)
    for item in items:
        url_map[item['image_url']].append(item)
        
    duplicates = {url: its for url, its in url_map.items() if len(its) > 1}
    
    import json
    with open("duplicates_data.json", "w") as f:
        json.dump({
            "total_items": len(items),
            "duplicates": list(duplicates.items()),
            "all_items": items
        }, f, indent=2)
    print("SAVED_TO:duplicates_data.json")

if __name__ == "__main__":
    check_duplicates()
