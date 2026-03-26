import requests
import json

url = 'http://localhost:8000/static/generated/2a28571a-eb8b-4ff8-aedb-2deb42ee0c11.jpg'
try:
    r = requests.get(url, timeout=5)
    print(f"Status: {r.status_code}")
    print(f"Headers: {json.dumps(dict(r.headers), indent=2)}")
    print(f"Body (first 500 chars):")
    print(r.text[:500])
except Exception as e:
    print(f"Error: {e}")
