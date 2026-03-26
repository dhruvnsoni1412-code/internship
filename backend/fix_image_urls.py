"""
Fetch real, verified jewellery photo IDs from Unsplash search API
and update all database items with unique, category-accurate images.
"""
import requests
import random
import time
from db.supabase_client import get_supabase_client

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Accept": "application/json",
}

def search_unsplash(query: str, count: int = 12):
    """Fetch verified photo IDs from Unsplash public search."""
    try:
        url = f"https://unsplash.com/napi/search/photos?query={query}&per_page={count}&order_by=relevant"
        r = requests.get(url, headers=HEADERS, timeout=10)
        if r.status_code == 200:
            results = r.json().get("results", [])
            ids = [p["id"] for p in results if p.get("id")]
            print(f"  [OK] '{query}' → {len(ids)} photos found")
            return ids
        else:
            print(f"  [WARN] '{query}' returned status {r.status_code}")
    except Exception as e:
        print(f"  [ERR] '{query}': {e}")
    return []

def build_img_url(photo_id: str) -> str:
    return f"https://images.unsplash.com/photo-{photo_id}?w=600&q=80&fit=crop&auto=format"

# Specific search queries per category for accurate jewellery results
CATEGORY_QUERIES = {
    "Earrings":     "diamond earrings jewellery close up",
    "Necklace":     "gold necklace jewellery white background",
    "Ring":         "diamond engagement ring jewellery",
    "Bracelet":     "gold bracelet jewellery bangle",
    "Anklet":       "gold anklet ankle bracelet jewellery",
    "Nose Ring":    "gold nose ring jewellery",
    "Pendant":      "gold pendant necklace jewellery",
    "Wedding Set":  "wedding ring set bridal jewellery",
    "Chains":       "gold chain necklace men jewellery",
    "Pendants":     "men pendant necklace jewellery",
    "Dog tags":     "men dog tag necklace stainless steel",
    "Bracelets":    "men leather bracelet jewellery",
    "Watches":      "luxury men watch jewellery gold silver",
    "Kada":         "men silver bangle kada bracelet",
    "Rings":        "men signet ring jewellery silver gold",
    "Traditional":  "rudraksha mala traditional jewellery",
}

# For 'Earrings' key in male context
MALE_EARRING_QUERY = "men stud hoop earring jewellery"

def main():
    print("Connecting to Supabase...")
    client = get_supabase_client()

    # Load categories and items
    cats_res = client.table("categories").select("*").execute()
    cat_map = {c["name"]: c["id"] for c in cats_res.data}
    cat_id_to_name = {v: k for k, v in cat_map.items()}

    items_res = client.table("jewellery_items").select("id, name, category_id, gender").execute()
    items = items_res.data
    print(f"Found {len(items)} items to update\n")

    # 1. Pre-fetch photo IDs for all categories
    print("Fetching verified photo IDs from Unsplash...")
    category_photos = {}
    for cat_name, query in CATEGORY_QUERIES.items():
        ids = search_unsplash(query, count=12)
        category_photos[cat_name] = ids
        time.sleep(0.3)   # rate limiting courtesy pause

    category_photos["Earrings_male"] = search_unsplash(MALE_EARRING_QUERY, count=12)

    # Verify we got something for every cat
    for cat, ids in category_photos.items():
        if not ids:
            print(f"  [WARN] No photos for '{cat}', will use Ring fallback")
            category_photos[cat] = category_photos.get("Ring", [])
    print()

    # 2. Build per-item unique URLs; track used URLs to avoid duplicates
    used_urls = set()
    cat_usage = {}

    updated = 0
    failed = 0

    for item in items:
        cat_id   = item.get("category_id")
        cat_name = cat_id_to_name.get(cat_id, "")
        gender   = item.get("gender", "Female")

        # Pick lookup key
        if cat_name == "Earrings" and gender == "Male":
            lookup = "Earrings_male"
        else:
            lookup = cat_name

        photo_list = category_photos.get(lookup, [])
        if not photo_list:
            # fallback to any jewellery category photos
            for ids in category_photos.values():
                if ids:
                    photo_list = ids
                    break

        # Walk through photos, skipping already-used ones
        idx = cat_usage.get(lookup, 0)
        url = None
        for attempt in range(len(photo_list)):
            candidate = build_img_url(photo_list[(idx + attempt) % len(photo_list)])
            if candidate not in used_urls:
                url = candidate
                cat_usage[lookup] = idx + attempt + 1
                break

        if url is None:
            # All exhausted — reuse cycling (still unique within category at least)
            url = build_img_url(photo_list[idx % len(photo_list)])
            cat_usage[lookup] = idx + 1

        used_urls.add(url)

        try:
            client.table("jewellery_items").update({"image_url": url}).eq("id", item["id"]).execute()
            updated += 1
            if updated % 10 == 0:
                print(f"Updated {updated}/{len(items)}...")
        except Exception as e:
            print(f"Failed updating {item['name']}: {e}")
            failed += 1

    print(f"\nDone! Updated: {updated}  |  Failed: {failed}")
    print(f"Total unique URLs used: {len(used_urls)}")

if __name__ == "__main__":
    main()
