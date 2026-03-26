import os
import shutil
from supabase import create_client
from dotenv import load_dotenv

# Load env
load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))
url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_KEY")
supabase = create_client(url, key)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
src_dir = os.path.join(BASE_DIR, 'static', 'images')
dst_dir = os.path.join(BASE_DIR, 'static', 'generated')
os.makedirs(dst_dir, exist_ok=True)

# Category ID to asset name mapping
cat_to_asset = {
    "8d2974de-cb84-4fb3-b14e-7a239040e253": "earrings.jpg",
    "22748a8f-82e0-46a2-882c-e01f0957e738": "necklace.jpg",
    "d56d243c-bd31-4a6d-a1f1-5bf75e1d347d": "ring.jpg",
    "19f3f1f1-5782-4391-843b-2d31fceccd63": "bracelet.jpg",
    "85090f8e-268b-4fb6-a090-2178a16f20c7": "anklet.jpg",
    "7d85865d-e4dd-4a54-8d37-be4874a508d5": "nosering.jpg",
    "5bde6f04-246e-458d-a8fd-2adfc8a9adc3": "pendant.jpg",
    "38c40e66-8050-41d7-9546-54afefbb6a42": "wedding-set.jpg"
}

def main():
    res = supabase.table("jewellery_items").select("id, category_id").execute()
    items = res.data
    restored = 0
    skipped = 0
    
    for item in items:
        item_id = item["id"]
        cat_id = item["category_id"]
        target_path = os.path.join(dst_dir, f"{item_id}.jpg")
        
        # If specific image was already copied (step 421), skip
        if os.path.exists(target_path):
            skipped += 1
            continue
            
        asset_name = cat_to_asset.get(cat_id, "hero-jewelry.jpg")
        src_path = os.path.join(src_dir, asset_name)
        
        if os.path.exists(src_path):
            shutil.copy(src_path, target_path)
            restored += 1
            
    print(f"Restored {restored} placeholders, Skipped {skipped} (already specific).")

if __name__ == "__main__":
    main()
