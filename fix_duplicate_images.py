import os
from PIL import Image, ImageOps, ImageEnhance
import json

# Paths
BASE_DIR = r"c:\Users\dhruv\Downloads\Project\face-gems-main (4)\face-gems-main"
IMAGES_DIR = os.path.join(BASE_DIR, "backend", "static", "images")
SQL_FILE = os.path.join(r"C:\Users\dhruv\.gemini\antigravity\brain\57a06d43-77ab-4cef-944c-4d3a283c76c3\.system_generated\steps\84\output.txt")

# Category to Base Image Mapping
CATEGORY_MAP = {
    "Earrings": ["earrings.jpg", "earrings2.jpg", "realistic_earrings.png"],
    "Necklace": ["necklace.jpg", "realistic_necklace.png", "hero-jewelry.jpg"],
    "Ring": ["ring.jpg", "ring2.jpg", "realistic_ring.png"],
    "Bracelet": ["bracelet.jpg", "bracelet2.jpg", "realistic_bracelet.png", "bangle.jpg"],
    "Anklet": ["anklet.jpg", "realistic_anklet.png"],
    "Nose Ring": ["nosering.jpg"],
    "Pendant": ["pendant.jpg"],
    "Wedding Set": ["wedding-set.jpg"]
}

def create_variation(base_image_path, output_path, variation_index):
    try:
        with Image.open(base_image_path) as img:
            img = img.convert("RGB")
            
            # Application of different transformations based on index
            if variation_index % 3 == 1:
                img = ImageOps.mirror(img)
            elif variation_index % 3 == 2:
                # Slight crop and resize
                w, h = img.size
                img = img.crop((w*0.05, h*0.05, w*0.95, h*0.95))
                img = img.resize((w, h), Image.Resampling.LANCZOS)
            
            # Slight color balance / brightness variation
            enhancer = ImageEnhance.Brightness(img)
            img = enhancer.enhance(1.0 + (variation_index * 0.05) % 0.2)
            
            img.save(output_path, "PNG")
            return True
    except Exception as e:
        print(f"Error processing {base_image_path}: {e}")
        return False

def main():
    # Read the data from the SQL output
    with open(SQL_FILE, 'r', encoding='utf-8') as f:
        data = json.load(f)
        items = json.loads(data['result'].split('<untrusted-data-3e6942c1-d7e5-4442-a513-8aa72a2477d7>\n')[1].split('\n</untrusted-data-3e6942c1-d7e5-4442-a513-8aa72a2477d7>')[0])

    category_counts = {}
    sql_updates = []

    for item in items:
        cat_name = item['category_name']
        item_id = item['id']
        
        if cat_name not in CATEGORY_MAP:
            # Fallback if category name doesn't match
            # Let's try to match case-insensitively or use an existing category
            matches = [k for k in CATEGORY_MAP.keys() if k.lower() in cat_name.lower() or cat_name.lower() in k.lower()]
            if matches:
                cat_name = matches[0]
            else:
                cat_name = "Necklace" # Default fallback
        
        base_images = CATEGORY_MAP[cat_name]
        count = category_counts.get(cat_name, 0)
        category_counts[cat_name] = count + 1
        
        base_image_name = base_images[count % len(base_images)]
        variation_idx = count // len(base_images)
        
        base_path = os.path.join(IMAGES_DIR, base_image_name)
        new_image_name = f"item_{item_id}.png"
        new_path = os.path.join(IMAGES_DIR, new_image_name)
        
        if create_variation(base_path, new_path, variation_idx):
            new_url = f"http://localhost:8000/static/images/{new_image_name}"
            sql_updates.append(f"UPDATE public.jewellery_items SET image_url = '{new_url}' WHERE id = '{item_id}';")
            print(f"Created {new_image_name} for {item['name']}")
        else:
            print(f"Failed to create image for {item['name']}")

    # Save SQL updates to a file
    with open("updates.sql", "w") as f:
        f.write("\n".join(sql_updates))
    print("SQL updates saved to updates.sql")

if __name__ == "__main__":
    main()
