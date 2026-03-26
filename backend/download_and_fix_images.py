import os
import urllib.parse
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests
from db.supabase_client import get_supabase_client

# Define the local directory to save generated images
STATIC_IMG_DIR = os.path.join(os.path.dirname(__file__), 'static', 'generated')
os.makedirs(STATIC_IMG_DIR, exist_ok=True)

def download_image(item):
    """Downloads an AI image for the given prompt and saves it locally."""
    item_id = item["id"]
    cat_name = item.get("cat_name", "Jewellery")
    metal = item.get("metal", "Gold")
    stone = item.get("stone", "None") or "None"
    gender = item.get("gender", "Female")
    
    stone_desc = f"with {stone}" if stone and stone != "None" else ""
    prompt = f"A single {metal} {cat_name} {stone_desc} for {gender}, isolated product shot, pure white background, extremely detailed, no background, no hands, no people"
    
    # URL encode prompt
    safe_prompt = urllib.parse.quote_plus(prompt)
    seed = abs(hash(item_id)) % 999999
    url = f"https://pollinations.ai/p/{safe_prompt}?width=600&height=600&nologo=true&seed={seed}"
    
    file_path = os.path.join(STATIC_IMG_DIR, f"{item_id}.jpg")
    local_url = f"http://localhost:8000/static/generated/{item_id}.jpg"
    
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }
    
    try:
        r = requests.get(url, headers=headers, timeout=45)
        content_type = r.headers.get("Content-Type", "")
        
        # Verify it's an image and not an HTML error page
        if r.status_code == 200 and "image" in content_type:
            # Also check magic bytes for JPEG or PNG
            if r.content.startswith(b'\xff\xd8') or r.content.startswith(b'\x89PNG'):
                with open(file_path, 'wb') as f:
                    f.write(r.content)
                print(f"[OK] Downloaded image for: {item_id}")
                return item, local_url
            else:
                print(f"[ERR] Downloaded content for {item_id} is not a valid image format (HTML/Challenge)")
                return item, None
        else:
            print(f"[ERR] Failed Download for {item_id} - HTTP {r.status_code}, Content-Type: {content_type}")
            return item, None
    except Exception as e:
        print(f"[ERR] Exception for {item_id}: {e}")
        return item, None

def process_all_jewellery():
    print("Connecting to Supabase...")
    client = get_supabase_client()

    cats_res = client.table("categories").select("*").execute()
    cat_id_to_name = {c["id"]: c["name"] for c in cats_res.data}

    items_res = client.table("jewellery_items").select("*").execute()
    items = items_res.data
    print(f"Found {len(items)} items to process.")
    
    # Pre-process items mapping for threads
    for item in items:
        item["cat_name"] = cat_id_to_name.get(item.get("category_id"), "Jewellery")

    results = []
    print("Downloading 100+ images concurrently. This may take a minute...")
    with ThreadPoolExecutor(max_workers=10) as executor:
        futures = {executor.submit(download_image, item): item for item in items}
        for future in as_completed(futures):
            results.append(future.result())

    print("\nUpdating Database with local static URLs...")
    updated = 0
    for item, local_url in results:
        if local_url:
            client.table("jewellery_items").update({"image_url": local_url}).eq("id", item["id"]).execute()
            updated += 1
            if updated % 10 == 0:
                print(f"Updated {updated}/{len(items)} items...")

    print(f"\nDone! Successfully regenerated, downloaded, and mapped {updated} local images.")

def main():
    process_all_jewellery()

if __name__ == "__main__":
    main()
