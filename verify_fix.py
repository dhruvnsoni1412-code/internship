import requests
import base64
import json

def test_analyze_face():
    url = "http://localhost:8000/api/v1/analyze-face"
    
    # Simple 1x1 black pixel in base64
    dummy_image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
    
    payload = {
        "imageBase64": dummy_image,
        "user_id": None
    }
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        print("Response Body:")
        print(json.dumps(response.json(), indent=2))
        
        if response.status_code == 200:
            data = response.json()
            if "success" in data and "data" in data:
                print("\n✅ Success! Response is correctly wrapped.")
            else:
                print("\n❌ Failure! Response is not correctly wrapped.")
        elif response.status_code == 400:
            # This is expected since the dummy image doesn't have a face
            data = response.json()
            print("\nGot 400 as expected (no face in dummy image).")
            print(f"Error detail: {data.get('detail')}")
        else:
            print(f"\nUnexpected status code: {response.status_code}")
            
    except Exception as e:
        print(f"Error connecting to backend: {e}")

if __name__ == "__main__":
    test_analyze_face()
