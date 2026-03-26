import os
import random
import uuid
from datetime import datetime, timedelta
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_ANON_KEY")

if not url or not key:
    print("Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY/ANON_KEY must be set in .env")
    exit(1)

supabase: Client = create_client(url, key)

FACE_SHAPES = ["Oval", "Round", "Square", "Heart", "Oblong"]
SKIN_TONES = ["Fair", "Light", "Medium", "Dark"]
GENDERS = ["Male", "Female"]
AGES = ["18-25", "25-35", "35-45", "45+"]

def seed_analyses(count=50):
    print(f"Seeding {count} face analyses...")
    
    # Get some valid user IDs from profiles if possible
    try:
        profiles_res = supabase.table("profiles").select("user_id").limit(10).execute()
        user_ids = [p["user_id"] for p in profiles_res.data] if profiles_res.data else [None]
    except:
        user_ids = [None]

    analyses = []
    end_date = datetime.now()
    start_date = end_date - timedelta(days=14)

    for _ in range(count):
        # Random date within last 14 days
        random_days = random.random() * 14
        created_at = (start_date + timedelta(days=random_days)).isoformat()
        
        face_shape = random.choice(FACE_SHAPES)
        skin_tone = random.choice(SKIN_TONES)
        gender = random.choice(GENDERS)
        age = random.choice(AGES)
        
        analysis = {
            "user_id": random.choice(user_ids),
            "face_shape": face_shape,
            "skin_tone": skin_tone,
            "predicted_gender": gender,
            "predicted_age": age,
            "created_at": created_at,
            "result": {
                "face_shape": face_shape,
                "skin_tone": skin_tone,
                "predicted_age": age,
                "predicted_gender": gender,
                "best_metals": ["Gold", "Silver"],
                "best_stones": ["Diamond"],
                "recommended_jewellery": []
            }
        }
        analyses.append(analysis)

    try:
        res = supabase.table("face_analyses").insert(analyses).execute()
        print(f"Successfully inserted {len(res.data)} analyses.")
    except Exception as e:
        print(f"Failed to seed analyses: {e}")

if __name__ == "__main__":
    seed_analyses()
