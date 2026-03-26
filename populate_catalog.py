import os
import json
from supabase import create_client
from dotenv import load_dotenv

# Load .env from backend directory
load_dotenv('backend/.env')

url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_KEY")
supabase = create_client(url, key)

bucket_name = "jewellery-images"

# Categories mapping (from cats_final.json)
category_map = {
    "Earrings": "8d2974de-cb84-4fb3-b14e-7a239040e253",
    "Necklace": "22748a8f-82e0-46a2-882c-e01f0957e738",
    "Ring": "d56d243c-bd31-4a6d-a1f1-5bf75e1d347d",
    "Bracelet": "19f3f1f1-5782-4391-843b-2d31fceccd63",
    "Anklet": "85090f8e-268b-4fb6-a090-2178a16f20c7",
    "Nose Ring": "7d85865d-e4dd-4a54-8d37-be4874a508d5",
    "Pendant": "5bde6f04-246e-458d-a8fd-2adfc8a9adc3",
    "Wedding Set": "38c40e66-8050-41d7-9546-54afefbb6a42"
}

# Image assets (mapping local path to a 'key' for reuse)
# Generated images:
# C:\Users\dhruv\.gemini\antigravity\brain\d6ce9b16-d3ee-446f-a92c-707753d3de75\gold_jhumkas_1773736441777.png
# C:\Users\dhruv\.gemini\antigravity\brain\d6ce9b16-d3ee-446f-a92c-707753d3de75\diamond_studs_platinum_1773736470160.png
# C:\Users\dhruv\.gemini\antigravity\brain\d6ce9b16-d3ee-446f-a92c-707753d3de75\pearl_drop_earrings_1773736495353.png
# C:\Users\dhruv\.gemini\antigravity\brain\d6ce9b16-d3ee-446f-a92c-707753d3de75\kundan_chandbalis_1773736519428.png
# C:\Users\dhruv\.gemini\antigravity\brain\d6ce9b16-d3ee-446f-a92c-707753d3de75\emerald_hoop_earrings_1773736556283.png
# C:\Users\dhruv\.gemini\antigravity\brain\d6ce9b16-d3ee-446f-a92c-707753d3de75\temple_haram_necklace_gold_1773736631760.png

base_artifact_path = r"C:\Users\dhruv\.gemini\antigravity\brain\d6ce9b16-d3ee-446f-a92c-707753d3de75"
base_static_path = r"c:\Users\dhruv\Downloads\Project\face-gems-main (4)\face-gems-main\backend\static\images"

def upload_image(file_path, storage_path):
    try:
        with open(file_path, "rb") as f:
            res = supabase.storage.from_(bucket_name).upload(storage_path, f, {"upsert": "true"})
            # Get public URL
            public_url = supabase.storage.from_(bucket_name).get_public_url(storage_path)
            return public_url
    except Exception as e:
        print(f"Upload failed for {file_path}: {e}")
        return None

# Items list (40 items)
items_to_add = [
    # --- Earrings (8 items) ---
    {"name": "Antique Gold Jhumkas", "cat": "Earrings", "metal": "Gold", "face": "Round, Oval", "tone": "Warm", "age": "Adult", "gender": "Female", "img": os.path.join(base_artifact_path, "gold_jhumkas_1773736441777.png")},
    {"name": "Solitaire Diamond Studs", "cat": "Earrings", "metal": "Platinum", "face": "All", "tone": "Any", "age": "Any", "gender": "Any", "img": os.path.join(base_artifact_path, "diamond_studs_platinum_1773736470160.png")},
    {"name": "South Sea Pearl Drops", "cat": "Earrings", "metal": "White Gold", "face": "Heart, Square", "tone": "Cool", "age": "Adult", "gender": "Female", "img": os.path.join(base_artifact_path, "pearl_drop_earrings_1773736495353.png")},
    {"name": "Bridal Kundan Chandbalis", "cat": "Earrings", "metal": "Gold", "face": "Long, Heart", "tone": "Warm", "age": "Adult", "gender": "Female", "img": os.path.join(base_artifact_path, "kundan_chandbalis_1773736519428.png")},
    {"name": "Modern Emerald Hoops", "cat": "Earrings", "metal": "Gold", "face": "Oval, Diamond", "tone": "Any", "age": "Young Adult", "gender": "Female", "img": os.path.join(base_artifact_path, "emerald_hoop_earrings_1773736556283.png")},
    {"name": "Traditional Gold Bali", "cat": "Earrings", "metal": "Gold", "face": "Square", "tone": "Warm", "age": "All", "gender": "Female", "img": os.path.join(base_static_path, "realistic_earrings.png")},

    # --- Necklace (5 items) ---
    {"name": "Temple Lakshmi Haram", "cat": "Necklace", "metal": "Gold", "face": "Long", "tone": "Warm", "age": "Adult", "gender": "Female", "img": os.path.join(base_artifact_path, "temple_haram_necklace_gold_1773736631760.png")},
    {"name": "Elegant Diamond Choker", "cat": "Necklace", "metal": "Platinum", "face": "V-Shape, Heart", "tone": "Cool", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "realistic_necklace.png")},
    {"name": "Classic 3-Row Pearl String", "cat": "Necklace", "metal": "Silver", "face": "All", "tone": "Any", "age": "Senior, Adult", "gender": "Female", "img": os.path.join(base_static_path, "necklace.jpg")},
    {"name": "Modern Gold Lariat", "cat": "Necklace", "metal": "Gold", "face": "Oval", "tone": "Warm", "age": "Young Adult", "gender": "Female", "img": os.path.join(base_static_path, "hero-jewelry.jpg")},
    {"name": "Heavy Bridal Kundan Haar", "cat": "Necklace", "metal": "Gold", "face": "Round", "tone": "Warm", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "wedding-set.jpg")},

    # --- Ring (5 items) ---
    {"name": "Solitaire Diamond Ring", "cat": "Ring", "metal": "Platinum", "face": "All", "tone": "Any", "age": "Any", "gender": "Any", "img": os.path.join(base_static_path, "realistic_ring.png")},
    {"name": "Antique Gold Band", "cat": "Ring", "metal": "Gold", "face": "All", "tone": "Warm", "age": "Any", "gender": "Any", "img": os.path.join(base_static_path, "ring.jpg")},
    {"name": "Emerald Cocktail Ring", "cat": "Ring", "metal": "Gold", "face": "All", "tone": "Any", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "ring2.jpg")},
    {"name": "Ruby Halo Ring", "cat": "Ring", "metal": "Rose Gold", "face": "All", "tone": "Any", "age": "Any", "gender": "Female", "img": os.path.join(base_static_path, "ring.jpg")},
    {"name": "Minimalist Silver Band", "cat": "Ring", "metal": "Silver", "face": "All", "tone": "Cool", "age": "Young Adult", "gender": "Any", "img": os.path.join(base_static_path, "ring2.jpg")},

    # --- Bracelet (5 items) ---
    {"name": "Gold Temple Bangle", "cat": "Bracelet", "metal": "Gold", "face": "All", "tone": "Warm", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "bangle.jpg")},
    {"name": "Diamond Tennis Bracelet", "cat": "Bracelet", "metal": "Platinum", "face": "All", "tone": "Any", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "realistic_bracelet.png")},
    {"name": "Solid Gold Kada", "cat": "Bracelet", "metal": "Gold", "face": "All", "tone": "Warm", "age": "Any", "gender": "Any", "img": os.path.join(base_static_path, "bracelet.jpg")},
    {"name": "Charm Bracelet", "cat": "Bracelet", "metal": "Silver", "face": "All", "tone": "Any", "age": "Teen, Young Adult", "gender": "Female", "img": os.path.join(base_static_path, "bracelet2.jpg")},
    {"name": "Designer Rose Gold Cuff", "cat": "Bracelet", "metal": "Rose Gold", "face": "All", "tone": "Warm", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "bracelet.jpg")},

    # --- Anklet (5 items) ---
    {"name": "Silver Ghungroo Anklet", "cat": "Anklet", "metal": "Silver", "face": "All", "tone": "Any", "age": "Any", "gender": "Female", "img": os.path.join(base_static_path, "anklet.jpg")},
    {"name": "Minimalist Gold Anklet", "cat": "Anklet", "metal": "Gold", "face": "All", "tone": "Warm", "age": "Any", "gender": "Female", "img": os.path.join(base_static_path, "realistic_anklet.png")},
    {"name": "Designer Bead Anklet", "cat": "Anklet", "metal": "Mixed", "face": "All", "tone": "Any", "age": "Any", "gender": "Female", "img": os.path.join(base_static_path, "anklet.jpg")},
    {"name": "Heavy Bridal Payal", "cat": "Anklet", "metal": "Silver", "face": "All", "tone": "Any", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "realistic_anklet.png")},
    {"name": "Contemporary Rose Gold Anklet", "cat": "Anklet", "metal": "Rose Gold", "face": "All", "tone": "Warm", "age": "Young Adult", "gender": "Female", "img": os.path.join(base_static_path, "anklet.jpg")},

    # --- Nose Ring (5 items) ---
    {"name": "Traditional Gold Nath", "cat": "Nose Ring", "metal": "Gold", "face": "Round", "tone": "Warm", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "nosering.jpg")},
    {"name": "Simple Diamond Nose Stud", "cat": "Nose Ring", "metal": "Gold", "face": "All", "tone": "Any", "age": "Any", "gender": "Female", "img": os.path.join(base_static_path, "nosering.jpg")},
    {"name": "Pearl Inlay Nose Ring", "cat": "Nose Ring", "metal": "Silver", "face": "Oval", "tone": "Any", "age": "Young Adult", "gender": "Female", "img": os.path.join(base_static_path, "nosering.jpg")},
    {"name": "Tribal Silver Nose Pin", "cat": "Nose Ring", "metal": "Silver", "face": "All", "tone": "Any", "age": "Young Adult", "gender": "Female", "img": os.path.join(base_static_path, "nosering.jpg")},
    {"name": "Rose Gold Septum Ring", "cat": "Nose Ring", "metal": "Rose Gold", "face": "All", "tone": "Any", "age": "Young Adult", "gender": "Female", "img": os.path.join(base_static_path, "nosering.jpg")},

    # --- Pendant (5 items) ---
    {"name": "Solitaire Diamond Pendant", "cat": "Pendant", "metal": "Platinum", "face": "All", "tone": "Any", "age": "Any", "gender": "Any", "img": os.path.join(base_static_path, "pendant.jpg")},
    {"name": "Gold Heart Pendant", "cat": "Pendant", "metal": "Gold", "face": "All", "tone": "Warm", "age": "Any", "gender": "Female", "img": os.path.join(base_static_path, "pendant.jpg")},
    {"name": "Emerald Leaf Pendant", "cat": "Pendant", "metal": "Gold", "face": "All", "tone": "Any", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "pendant.jpg")},
    {"name": "Religious Gold Pendant", "cat": "Pendant", "metal": "Gold", "face": "All", "tone": "Warm", "age": "All", "gender": "Any", "img": os.path.join(base_static_path, "pendant.jpg")},
    {"name": "Amethyst Silver Pendant", "cat": "Pendant", "metal": "Silver", "face": "All", "tone": "Cool", "age": "Any", "gender": "Female", "img": os.path.join(base_static_path, "pendant.jpg")},

    # --- Wedding Set (6 items) ---
    {"name": "Royal Maharani Bridal Set", "cat": "Wedding Set", "metal": "Gold", "face": "All", "tone": "Warm", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "wedding-set.jpg")},
    {"name": "Solitaire Wedding Duo", "cat": "Wedding Set", "metal": "Platinum", "face": "All", "tone": "Any", "age": "Adult", "gender": "Any", "img": os.path.join(base_static_path, "wedding-set.jpg")},
    {"name": "Antique Temple Wedding Set", "cat": "Wedding Set", "metal": "Gold", "face": "Round", "tone": "Warm", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "wedding-set.jpg")},
    {"name": "Modern Platinum Bridal Set", "cat": "Wedding Set", "metal": "Platinum", "face": "Square, Long", "tone": "Cool", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "wedding-set.jpg")},
    {"name": "Heritage Emerald Wedding Set", "cat": "Wedding Set", "metal": "Gold", "face": "Oval", "tone": "Any", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "wedding-set.jpg")},
    {"name": "Elegant Diamond Wedding Set", "cat": "Wedding Set", "metal": "Platinum", "face": "Heart, Diamond", "tone": "Cool", "age": "Adult", "gender": "Female", "img": os.path.join(base_static_path, "wedding-set.jpg")},
]

def main():
    # Clean old items if any
    print("Cleaning existing jewellery items...")
    supabase.table("jewellery_items").delete().neq("id", "00000000-0000-0000-0000-000000000000").execute()

    # Upload and Insert
    image_cache = {}
    
    print(f"Starting population of {len(items_to_add)} items...")
    
    for item in items_to_add:
        local_path = item["img"]
        file_name = os.path.basename(local_path)
        
        # Avoid redundant uploads
        if local_path not in image_cache:
            unique_name = f"{item['cat'].lower().replace(' ', '_')}_{file_name}"
            url = upload_image(local_path, unique_name)
            image_cache[local_path] = url
        
        image_url = image_cache[local_path]
        
        if not image_url:
            print(f"Skipping {item['name']} due to image upload failure.")
            continue
            
        payload = {
            "name": item["name"],
            "category_id": category_map[item["cat"]],
            "metal_type": item["metal"],
            "face_shape_match": item["face"],
            "skin_tone_match": item["tone"],
            "age_group": item["age"],
            "gender": item["gender"],
            "image_url": image_url
        }
        
        res = supabase.table("jewellery_items").insert(payload).execute()
        print(f"Inserted: {item['name']}")

    print("Population complete!")

if __name__ == "__main__":
    main()
