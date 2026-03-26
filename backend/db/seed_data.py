import os
import json
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("Error: SUPABASE_URL or SUPABASE_KEY/SUPABASE_SERVICE_ROLE_KEY not found in .env")
    exit(1)

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Hardcoded data from jewellery.ts (simplified representation)
jewellery_categories = [
    "Earrings", "Necklace", "Ring", "Bracelet", "Anklet", "Nose Ring", "Pendant", "Wedding Set"
]

# Note: Image URLs should ideally be hosted somewhere (Supabase Storage)
# For now, we'll store the names or dummy URLs as reference.

def seed_db():
    print("Seeding database...")
    
    # 1. Seed Categories
    category_map = {}
    for cat_name in jewellery_categories:
        data = supabase.table("categories").upsert({"name": cat_name}, on_conflict="name").execute()
        if data.data:
            category_map[cat_name] = data.data[0]["id"]
            print(f"Category '{cat_name}' seeded/updated.")

    # 2. Seed Jewellery Items (Mapping from jewellery.ts)
    base_image_url = "http://localhost:8000/static/images"
    
    items = [
        # EARRINGS
        {"name": "Teardrop Diamond Earrings", "category": "Earrings", "metal": "Platinum", "stone": "Diamond", "reason": "Ideal for oval and round face shapes — the elongated design adds length and accentuates cheekbones beautifully.", "image_url": f"{base_image_url}/realistic_earrings.png"},
        {"name": "Gold Chandelier Earrings", "category": "Earrings", "metal": "Gold", "stone": "None", "reason": "Classic warm gold tone perfect for matching warm skin undertones and balancing a strong jawline.", "image_url": f"{base_image_url}/earrings.jpg"},
        {"name": "Sapphire Stud Earrings", "category": "Earrings", "metal": "Silver", "stone": "Sapphire", "reason": "A subtle pop of color for cool undertones. Clean and minimalist for all face shapes.", "image_url": f"{base_image_url}/earrings2.jpg"},
        {"name": "Rose Gold Hoop Earrings", "category": "Earrings", "metal": "Rose Gold", "stone": "None", "reason": "Curves soften angular face shapes (like square and diamond), while rose gold adds a flush of warmth.", "image_url": f"{base_image_url}/realistic_earrings.png"},
        {"name": "Emerald Drop Earrings", "category": "Earrings", "metal": "Platinum", "stone": "Emerald", "reason": "Provides a stunning contrast against dark hair and highlights olive to warm skin tones.", "image_url": f"{base_image_url}/earrings.jpg"},
        {"name": "Diamond Cluster Studs", "category": "Earrings", "metal": "Gold", "stone": "Diamond", "reason": "Draws attention to the eyes and cheekbones without overwhelming delicate features.", "image_url": f"{base_image_url}/earrings2.jpg"},
        
        # NECKLACE
        {"name": "Royal Gold Necklace", "category": "Necklace", "metal": "Gold", "stone": "None", "reason": "A statement piece ideal for bringing a radiant, harmonious glow to warm skin tones.", "image_url": f"{base_image_url}/realistic_necklace.png"},
        {"name": "Silver Diamond Choker", "category": "Necklace", "metal": "Silver", "stone": "Diamond", "reason": "Accentuates the neckline and balances long or oval face shapes.", "image_url": f"{base_image_url}/necklace.jpg"},
        {"name": "Rose Gold Layered Chain", "category": "Necklace", "metal": "Rose Gold", "stone": "None", "reason": "Modern and versatile, perfectly flattering for neutral and warm complexions.", "image_url": f"{base_image_url}/realistic_necklace.png"},
        {"name": "Platinum Emerald Collar", "category": "Necklace", "metal": "Platinum", "stone": "Emerald", "reason": "A luxurious fit for cool undertones, drawing the eye upwards.", "image_url": f"{base_image_url}/necklace.jpg"},
        {"name": "Traditional Ruby Necklace", "category": "Necklace", "metal": "Gold", "stone": "Ruby", "reason": "Rich ruby tones contrast beautifully with traditional warm gold, enhancing naturally glowing skin.", "image_url": f"{base_image_url}/realistic_necklace.png"},
        {"name": "Princess Cut Diamond Necklace", "category": "Necklace", "metal": "Gold", "stone": "Diamond", "reason": "Timeless brilliance that suits every face shape and adds sparkle to your profile.", "image_url": f"{base_image_url}/necklace.jpg"},
        
        # RING
        {"name": "Solitaire Diamond Ring", "category": "Ring", "metal": "Gold", "stone": "Diamond", "reason": "A timeless classic that works with every skin tone. The brilliant cut maximises light reflection.", "image_url": f"{base_image_url}/realistic_ring.png"},
        {"name": "Platinum Halo Ring", "category": "Ring", "metal": "Platinum", "stone": "Diamond", "reason": "Double halo setting in platinum maximises brilliance and pairs beautifully with cool skin undertones.", "image_url": f"{base_image_url}/ring.jpg"},
        {"name": "Rose Gold Eternity Band", "category": "Ring", "metal": "Rose Gold", "stone": "Diamond", "reason": "A circle of diamonds symbolises eternal love, enhanced by the soft glow of rose gold.", "image_url": f"{base_image_url}/ring2.jpg"},
        {"name": "Emerald Cut Silver Ring", "category": "Ring", "metal": "Silver", "stone": "Emerald", "reason": "An elegant, elongated shape that makes fingers appear slender and graceful.", "image_url": f"{base_image_url}/realistic_ring.png"},
        {"name": "Ruby Vintage Gold Ring", "category": "Ring", "metal": "Gold", "stone": "Ruby", "reason": "Intricate vintage detailing in warm gold that complements deeply pigmented skin.", "image_url": f"{base_image_url}/ring.jpg"},
        {"name": "Sapphire Engagement Ring", "category": "Ring", "metal": "Platinum", "stone": "Sapphire", "reason": "Cool blue hues in a bright platinum setting create a striking combination.", "image_url": f"{base_image_url}/ring2.jpg"},
        
        # BRACELET
        {"name": "Heritage Gold Bangle", "category": "Bracelet", "metal": "Gold", "stone": "None", "reason": "Intricate filigree craftsmanship in warm gold — perfect for warm undertones and traditional elegance.", "image_url": f"{base_image_url}/realistic_bracelet.png"},
        {"name": "Diamond Tennis Bracelet", "category": "Bracelet", "metal": "Platinum", "stone": "Diamond", "reason": "A classic strand of diamonds that flatters every skin tone.", "image_url": f"{base_image_url}/bracelet.jpg"},
        {"name": "Rose Gold Charm Bracelet", "category": "Bracelet", "metal": "Rose Gold", "stone": "Sapphire", "reason": "Vibrant gemstones set in rose gold create a playful yet luxurious statement piece for every occasion.", "image_url": f"{base_image_url}/bracelet2.jpg"},
        {"name": "Silver Cuff Bracelet", "category": "Bracelet", "metal": "Silver", "stone": "None", "reason": "A sleek, modern design that is especially striking on cool undertones.", "image_url": f"{base_image_url}/realistic_bracelet.png"},
        {"name": "Ruby Inlaid Bangle", "category": "Bracelet", "metal": "Gold", "stone": "Ruby", "reason": "Adding a touch of regal red to traditional gold, complementing warm complexions.", "image_url": f"{base_image_url}/bangle.jpg"},
        {"name": "Emerald Link Bracelet", "category": "Bracelet", "metal": "Silver", "stone": "Emerald", "reason": "Geometric links dotted with bright emeralds for a contemporary edge.", "image_url": f"{base_image_url}/bracelet.jpg"},
        
        # ANKLET
        {"name": "Crystal Charm Anklet", "category": "Anklet", "metal": "Gold", "stone": "None", "reason": "Delicate gold chain with sparkling crystal accents, adding a subtle touch of glamour to any outfit.", "image_url": f"{base_image_url}/realistic_anklet.png"},
        {"name": "Silver Bell Anklet", "category": "Anklet", "metal": "Silver", "stone": "None", "reason": "A traditional minimal silver anklet flattering for cool undertones.", "image_url": f"{base_image_url}/anklet.jpg"},
        {"name": "Rose Gold Layered Anklet", "category": "Anklet", "metal": "Rose Gold", "stone": "Diamond", "reason": "Double layers catch the light beautifully, enhancing warm to neutral tones.", "image_url": f"{base_image_url}/realistic_anklet.png"},
        {"name": "Platinum Diamond Payal", "category": "Anklet", "metal": "Platinum", "stone": "Diamond", "reason": "Luxurious pure platinum studded with tiny diamonds for an ultra-premium feel.", "image_url": f"{base_image_url}/anklet.jpg"},
        {"name": "Ruby Droplet Anklet", "category": "Anklet", "metal": "Gold", "stone": "Ruby", "reason": "A striking, colorful design perfect for festive occasions.", "image_url": f"{base_image_url}/realistic_anklet.png"},
        
        # NOSE RING
        {"name": "Diamond Stud Nose Ring", "category": "Nose Ring", "metal": "Gold", "stone": "Diamond", "reason": "A minimalist gold nose ring with a single diamond stud — elegant, refined, and perfect for all face shapes.", "image_url": f"{base_image_url}/nosering.jpg"},
        {"name": "Silver Hoop Nose Ring", "category": "Nose Ring", "metal": "Silver", "stone": "None", "reason": "A delicate silver hoop highlighting the center of the face, flattering on cool skin tones.", "image_url": f"{base_image_url}/nosering.jpg"},
        {"name": "Rose Gold Bridal Nath", "category": "Nose Ring", "metal": "Rose Gold", "stone": "Ruby", "reason": "An intricate traditional piece capturing the warm blush of rose gold.", "image_url": f"{base_image_url}/nosering.jpg"},
        {"name": "Platinum Emerald Nose Pin", "category": "Nose Ring", "metal": "Platinum", "stone": "Emerald", "reason": "A subtle pop of vibrant green set against bright, modern platinum.", "image_url": f"{base_image_url}/nosering.jpg"},
        {"name": "Traditional Gold Nath", "category": "Nose Ring", "metal": "Gold", "stone": "None", "reason": "A masterfully crafted piece for festive wear, amplifying warm, golden undertones.", "image_url": f"{base_image_url}/nosering.jpg"},
        
        # PENDANT
        {"name": "Golden Teardrop Pendant", "category": "Pendant", "metal": "Gold", "stone": "Diamond", "reason": "A stunning gold and diamond pendant that draws the eye downward, elongating the neckline for every face shape.", "image_url": f"{base_image_url}/pendant.jpg"},
        {"name": "Emerald Halo Pendant", "category": "Pendant", "metal": "Platinum", "stone": "Emerald", "reason": "A striking central emerald surrounded by diamonds, perfect for contrasting cool skin tones.", "image_url": f"{base_image_url}/realistic_necklace.png"},
        {"name": "Minimalist Silver Bar", "category": "Pendant", "metal": "Silver", "stone": "None", "reason": "A sleek, modern design that is universally flattering.", "image_url": f"{base_image_url}/pendant.jpg"},
        {"name": "Sapphire Drop Pendant", "category": "Pendant", "metal": "Rose Gold", "stone": "Sapphire", "reason": "An elegant drop design that pairs cool blue with romantic rose gold.", "image_url": f"{base_image_url}/realistic_necklace.png"},
        {"name": "Ruby Heart Pendant", "category": "Pendant", "metal": "Gold", "stone": "Ruby", "reason": "A vibrant romantic classic, highly complementary to warm and deep skin.", "image_url": f"{base_image_url}/pendant.jpg"},
        
        # WEDDING SET
        {"name": "Royal Bridal Set", "category": "Wedding Set", "metal": "Gold", "stone": "Diamond", "reason": "A complete bridal ensemble with necklace, earrings, and maang tikka — designed for the perfect wedding glow.", "image_url": f"{base_image_url}/wedding-set.jpg"},
        {"name": "Platinum Diamond Bridal Set", "category": "Wedding Set", "metal": "Platinum", "stone": "Diamond", "reason": "A breathtakingly brilliant all-diamond set that radiates pure elegance and reflects cool undertones.", "image_url": f"{base_image_url}/realistic_necklace.png"},
        {"name": "Temple Jewellery Set", "category": "Wedding Set", "metal": "Gold", "stone": "Ruby", "reason": "Heritage temple designs featuring intricately carved gold and ruby accents.", "image_url": f"{base_image_url}/wedding-set.jpg"},
        {"name": "Emerald & Pearl Set", "category": "Wedding Set", "metal": "Silver", "stone": "Emerald", "reason": "A refreshing combination that brings a glowing, regal presence to bridal attire.", "image_url": f"{base_image_url}/realistic_necklace.png"},
        {"name": "Rose Gold Contemporary Set", "category": "Wedding Set", "metal": "Rose Gold", "stone": "None", "reason": "A modern, floral-inspired set bringing warmth and a blush tone to the bride.", "image_url": f"{base_image_url}/wedding-set.jpg"}
    ]

    for item in items:
        cat_id = category_map.get(item["category"])
        if cat_id:
            supabase.table("jewellery_items").upsert({
                "category_id": cat_id,
                "name": item["name"],
                "metal": item["metal"],
                "stone": item["stone"],
                "reason": item["reason"],
                "image_url": item["image_url"]
            }, on_conflict="name").execute()
            print(f"Item '{item['name']}' seeded.")

if __name__ == "__main__":
    seed_db()
