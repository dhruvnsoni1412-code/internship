from dotenv import load_dotenv
import sys
import os

# Add backend to path and load env
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "backend"))
sys.path.append(backend_dir)
load_dotenv(os.path.join(backend_dir, ".env"))

from service.prediction_service import PredictionService

def test_ai_logic():
    print("Testing AI Improvement Logic...")
    service = PredictionService()
    
    # 1. Test Shape Classification Refinement
    print("\n[1] Testing Face Shape Classification:")
    shapes = [
        {"fw": 100, "cw": 100, "jw": 80, "fh": 100, "expected": "Round"},
        {"fw": 100, "cw": 100, "jw": 95, "fh": 105, "expected": "Square"},
        {"fw": 150, "cw": 120, "jw": 80, "fh": 110, "expected": "Heart"},
        {"fw": 100, "cw": 100, "jw": 80, "fh": 140, "expected": "Oblong"},
        {"fw": 100, "cw": 100, "jw": 80, "fh": 120, "expected": "Oval"},
    ]
    
    for s in shapes:
        result = service._classify_face_shape_refined(s["fw"], s["cw"], s["jw"], s["fh"])
        print(f"  Inputs: {s} -> Result: {result} (Match: {result == s['expected']})")

    # 2. Test Recommendation Logic & Reason Generation
    print("\n[2] Testing Recommendation & Reason Generation:")
    try:
        metals, stones, recs = service._get_premium_recommendations("Round", "Fair", "Female", "25-35")
        print(f"  Tone: Fair -> Metals: {metals}")
        print(f"  Total Recommendations: {len(recs)}")
        if recs:
            print(f"  Sample Reason (Round Earrings): {recs[0]['reason']}")
            
        metals_d, stones_d, recs_d = service._get_premium_recommendations("Square", "Dark", "Female", "25-35")
        print(f"\n  Tone: Dark -> Metals: {metals_d}")
        if recs_d:
            print(f"  Sample Reason (Square Necklace): {recs_d[1]['reason'] if len(recs_d)>1 else recs_d[0]['reason']}")
    except Exception as e:
        print(f"  Recommendation error: {e}")

if __name__ == "__main__":
    test_ai_logic()
