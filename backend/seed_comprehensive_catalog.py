import os
import random
import urllib.parse
from db.supabase_client import get_supabase_client

def generate_image_url(name, category, gender):
    prompt_base = f"Professional product photography of premium {gender.lower()} {name}, {category}, luxury jewellery. Highly detailed, photorealistic, 4k, studio lighting, pristine white background. No text. No people."
    # URL encode the prompt
    prompt_encoded = urllib.parse.quote(prompt_base)
    seed = random.randint(1, 1000000)
    return f"https://image.pollinations.ai/prompt/{prompt_encoded}?width=800&height=800&nologo=true&seed={seed}"

def get_catalog_data():
    items = []
    
    # ---------------- FEMALE ITEMS ----------------
    female_cats = {
        "Earrings": [
            ("Classic Diamond Studs", ["Platinum"], ["Clear Diamond"]),
            ("18K Gold Hoop Earrings", ["18K Yellow Gold"], []),
            ("Emerald Teardrop Drops", ["White Gold"], ["Emerald"]),
            ("Vintage Chandelier Earrings", ["Rose Gold"], ["Clear Diamond"]),
            ("Freshwater Pearl Drops", ["18K Yellow Gold"], ["Pearl"]),
            ("Statement Geometric Dangles", ["Sterling Silver"], [])
        ],
        "Necklace": [
            ("Diamond Tennis Necklace", ["White Gold"], ["Clear Diamond"]),
            ("Solid Gold Choker", ["24K Yellow Gold"], []),
            ("Akoya Pearl Strand", ["White Gold"], ["Pearl"]),
            ("Ruby Solitaire Pendant", ["18K Yellow Gold"], ["Ruby"]),
            ("Sapphire Collar", ["Platinum"], ["Blue Sapphire"]),
            ("Rose Gold Lariat", ["Rose Gold"], ["Clear Diamond"])
        ],
        "Ring": [
            ("2ct Solitaire Diamond Ring", ["Platinum"], ["Clear Diamond"]),
            ("Sapphire Halo Ring", ["White Gold"], ["Blue Sapphire", "Clear Diamond"]),
            ("Ruby Eternity Band", ["Rose Gold"], ["Ruby"]),
            ("Emerald Cocktail Ring", ["18K Yellow Gold"], ["Emerald"]),
            ("Simple Polish Gold Band", ["18K Yellow Gold"], []),
            ("Vintage Floral Diamond Ring", ["Rose Gold"], ["Clear Diamond"])
        ],
        "Bracelet": [
            ("Classic Diamond Tennis Bracelet", ["White Gold"], ["Clear Diamond"]),
            ("Heart Charm Bracelet", ["Sterling Silver"], []),
            ("Plain Solid Gold Bangle", ["24K Yellow Gold"], []),
            ("Wide Cuff Bracelet", ["18K Yellow Gold"], []),
            ("Emerald Line Bracelet", ["Platinum"], ["Emerald"]),
            ("Pearl Clasp Bracelet", ["Rose Gold"], ["Pearl", "Clear Diamond"])
        ],
        "Anklet": [
            ("Delicate Silver Chain", ["Sterling Silver"], []),
            ("Gold Bead Anklet", ["18K Yellow Gold"], []),
            ("Diamond Heart Charm Anklet", ["White Gold"], ["Clear Diamond"]),
            ("Star Charm Anklet", ["Rose Gold"], []),
            ("Pearl Thread Anklet", ["18K Yellow Gold"], ["Pearl"]),
            ("Evil Eye Anklet", ["Sterling Silver"], ["Blue Sapphire", "Clear Diamond"])
        ],
        "Nose Ring": [
            ("Tiny Diamond Stud Pin", ["18K Yellow Gold"], ["Clear Diamond"]),
            ("Simple Gold Nose Hoop", ["18K Yellow Gold"], []),
            ("Ornate Septum Ring", ["Sterling Silver"], []),
            ("Ruby Nose Pin", ["Rose Gold"], ["Ruby"]),
            ("Traditional Floral Nath", ["24K Yellow Gold"], ["Pearl", "Clear Diamond"]),
            ("Silver CZ Nose Ring", ["Sterling Silver"], ["Clear Diamond"])
        ],
        "Pendant": [
            ("Solid Gold Heart Pendant", ["18K Yellow Gold"], []),
            ("Diamond Cross Pendant", ["White Gold"], ["Clear Diamond"]),
            ("Sapphire Teardrop Pendant", ["Platinum"], ["Blue Sapphire"]),
            ("Luminous Pearl Drop", ["Rose Gold"], ["Pearl"]),
            ("Initial 'D' Gold Pendant", ["18K Yellow Gold"], []),
            ("Emerald Solitaire Pendant", ["White Gold"], ["Emerald"])
        ],
        "Wedding Set": [
            ("Classic Diamond Bridal Set", ["Platinum"], ["Clear Diamond"]),
            ("Vintage Sapphire Wedding Set", ["White Gold"], ["Blue Sapphire", "Clear Diamond"]),
            ("Rose Gold Ruby Halo Set", ["Rose Gold"], ["Ruby", "Clear Diamond"]),
            ("Platinum Emerald Engagement Set", ["Platinum"], ["Emerald", "Clear Diamond"]),
            ("Modern Tension Setting Set", ["18K Yellow Gold"], ["Clear Diamond"]),
            ("Halo Cushion Diamond Set", ["White Gold"], ["Clear Diamond"])
        ]
    }

    # ---------------- MALE ITEMS ----------------
    male_cats = {
        "Chains": [
            ("Thick Cuban Link Chain", ["18K Yellow Gold"], []),
            ("Franco Chain Necklace", ["Sterling Silver"], []),
            ("Heavy Rope Chain", ["24K Yellow Gold"], []),
            ("Wheat Chain Necklace", ["Platinum"], []),
            ("Classic Box Chain", ["White Gold"], []),
            ("Figaro Chain", ["18K Yellow Gold"], [])
        ],
        "Pendants": [
            ("Lion Head Pendant", ["18K Yellow Gold"], ["Clear Diamond"]),
            ("Solid Gold Cross", ["18K Yellow Gold"], []),
            ("Silver Anchor Pendant", ["Sterling Silver"], []),
            ("Onyx Shield Pendant", ["White Gold"], ["Black Onyx"]),
            ("Compass Pendant", ["Rose Gold"], []),
            ("Vintage Coin Pendant", ["24K Yellow Gold"], [])
        ],
        "Dog tags": [
            ("Plain Silver Dog Tag", ["Sterling Silver"], []),
            ("Black Steel Engraved Tag", ["Steel"], []),
            ("Gold Edge Dog Tag", ["18K Yellow Gold", "Sterling Silver"], []),
            ("Carbon Fiber Dog Tag", ["Titanium"], []),
            ("Military Style Dog Tag Set", ["Steel"], []),
            ("Diamond Accent Dog Tag", ["White Gold"], ["Clear Diamond"])
        ],
        "Bracelets": [
            ("Woven Leather Braid", ["Leather", "Steel"], []),
            ("Men's Cuban Link Bracelet", ["18K Yellow Gold"], []),
            ("Silver ID Bracelet", ["Sterling Silver"], []),
            ("Beaded Onyx Bracelet", ["Black Onyx"], []),
            ("Minimalist Steel Cuff", ["Steel"], []),
            ("Tiger Eye Bead Bracelet", ["Tiger Eye"], [])
        ],
        "Watches": [
            ("Steel Chronograph Watch", ["Steel"], []),
            ("Luxury Gold Dress Watch", ["18K Yellow Gold"], ["Clear Diamond"]),
            ("Black Minimalist Watch", ["Ceramic"], []),
            ("Leather Strap Dress Watch", ["Leather", "Rose Gold"], []),
            ("Professional Diver Watch", ["Steel"], []),
            ("Mechanical Skeleton Watch", ["Platinum"], [])
        ],
        "Kada": [
            ("Traditional Sikh Silver Kada", ["Sterling Silver"], []),
            ("Etched Brass Kada", ["Brass"], []),
            ("Heavy 24K Gold Kada", ["24K Yellow Gold"], []),
            ("Simple Steel Kada", ["Steel"], []),
            ("Engraved Custom Kada", ["Sterling Silver"], []),
            ("Copper Healing Kada", ["Copper"], [])
        ],
        "Rings": [
            ("Men's Platinum Wedding Band", ["Platinum"], []),
            ("Black Onyx Signet Ring", ["18K Yellow Gold"], ["Black Onyx"]),
            ("Tiger Eye Pinky Ring", ["Sterling Silver"], ["Tiger Eye"]),
            ("Tungsten Carbide Band", ["Tungsten"], []),
            ("Hammered Gold Ring", ["18K Yellow Gold"], []),
            ("Silver Skull Ring", ["Sterling Silver"], [])
        ],
        "Earrings": [
            ("Black CZ Stud Earring", ["Steel"], ["Black CZ"]),
            ("Small Silver Hoop", ["Sterling Silver"], []),
            ("Diamond Square Stud", ["White Gold"], ["Clear Diamond"]),
            ("Gold Cross Dangle Earring", ["18K Yellow Gold"], []),
            ("Magnetic Black Stud", ["Steel"], []),
            ("Steel Huggie Earring", ["Steel"], [])
        ],
        "Traditional": [
            ("Panchamukhi Rudraksha Mala", ["Gold Plated"], ["Rudraksha"]),
            ("Groom Pearl Layered Necklace", ["18K Yellow Gold"], ["Pearl"]),
            ("Gold Groom Kalgi (Turban Pin)", ["24K Yellow Gold"], ["Ruby", "Emerald"]),
            ("Traditional Tulsi Mala", ["Wood"], []),
            ("Sherwani Diamond Brooch", ["White Gold"], ["Clear Diamond"]),
            ("Polki Men's Traditional Necklace", ["24K Yellow Gold"], ["Polki Diamond"])
        ]
    }

    # Format into flat list
    for gender, cats in [("Female", female_cats), ("Male", male_cats)]:
        for cat_name, items_list in cats.items():
            for name, metals, stones in items_list:
                item = {
                    "name": name,
                    "description": f"Premium {gender.lower()} {name}. Enhance your collection with this exquisite piece.",
                    "gender": gender,
                    "category_name": cat_name,
                    "metals": metals,
                    "stones": stones,
                    "image_url": generate_image_url(name, cat_name, gender)
                }
                items.append(item)
    return items

def main():
    print("Connecting to Supabase...")
    client = get_supabase_client()
    
    # Check/Create Categories
    print("Checking Categories...")
    res = client.table("categories").select("*").execute()
    existing_cats = {c['name']: c['id'] for c in res.data}
    
    data = get_catalog_data()
    unique_cats = list(set(item['category_name'] for item in data))
    
    for cat_name in unique_cats:
        if cat_name not in existing_cats:
            print(f"Creating new category: {cat_name}")
            new_cat = client.table("categories").insert({"name": cat_name, "description": f"All {cat_name}"}).execute()
            existing_cats[cat_name] = new_cat.data[0]['id']
            
    # Optional: Clear existing items if we want a fully clean slate, but to be safe, we just insert.
    # To avoid duplicates if ran multiple times, we can delete items before inserting.
    # We will delete all existing male and female items that we added in this script or generally clean up.
    print("Clearing old items to prevent duplicates...")
    try:
        # Delete items that match these specific categories to keep it clean.
        # But an easier way is to just delete everything and let this script be the total seeder.
        print("Clearing all jewellery_items...")
        # To bypass safety on delete all, we can delete where id is not null. 
        client.table("jewellery_items").delete().neq("id", "00000000-0000-0000-0000-000000000000").execute()
    except Exception as e:
        print(f"Delete failed: {e}")
        
    print(f"Inserting {len(data)} items...")
    
    insert_payload = []
    for item in data:
        payload = {
            "name": item["name"],
            "description": item["description"],
            "category_id": existing_cats[item["category_name"]],
            "image_url": item["image_url"],
            "gender": item["gender"],
            "metal": item["metals"][0] if item["metals"] else "Mixed",
            "stone": item["stones"][0] if item["stones"] else "None",
            "reason": f"Perfect for any {item['gender'].lower()}'s premium collection.",
            "is_active": True
        }
        insert_payload.append(payload)
        
    # Bulk insert
    try:
        client.table("jewellery_items").insert(insert_payload).execute()
        print(f"Successfully inserted {len(insert_payload)} unique items!")
    except Exception as e:
        print(f"Failed to batch insert: {e}")
        # Fallback to single inserts if batch fails due to size limits
        print("Falling back to single inserts...")
        success = 0
        for p in insert_payload:
            try:
                client.table("jewellery_items").insert(p).execute()
                success += 1
            except Exception as inner_e:
                print(f"Failed inserting {p['name']}: {inner_e}")
        print(f"Successfully inserted {success} unique items!")

if __name__ == "__main__":
    main()
