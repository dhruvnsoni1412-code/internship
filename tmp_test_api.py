import requests
import base64

# Create a dummy image
with open("test_img.png", "wb") as f:
    f.write(base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="))

with open("test_img.png", "rb") as f:
    b64 = base64.b64encode(f.read()).decode('utf-8')

# Call the API
res = requests.post("http://localhost:8000/api/v1/analyze-face", json={"imageBase64": b64})
print(res.status_code)
if res.status_code == 200:
    data = res.json()
    recs = data.get("data", {}).get("recommended_jewellery", [])
    print(f"Got {len(recs)} recommendations")
    for r in recs:
        print(f"- {r.get('name')} | ID: {bool(r.get('id'))} | Img: {bool(r.get('image_url'))}")
else:
    print(res.text)
