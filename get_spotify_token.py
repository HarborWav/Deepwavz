import requests, base64

CLIENT_ID = "c9e3d0dddc03471e91384d9988d802c7"
CLIENT_SECRET = "0091a1ebfd1843d29068566aa66982a1"

auth_str = f"{CLIENT_ID}:{CLIENT_SECRET}".strip()
b64_auth = base64.b64encode(auth_str.encode()).decode()

url = "https://accounts.spotify.com/api/token"
headers = {"Authorization": f"Basic {b64_auth}"}
data = {"grant_type": "client_credentials"}

print("🌊 Requesting Spotify token...")
response = requests.post(url, headers=headers, data=data)

if response.status_code == 200:
    token = response.json()["access_token"]
    print("\n✅ Spotify Bearer Token:\n")
    print(token)
    print("\n⏳ Expires in 1 hour.")
else:
    print(f"⚠️ Failed to get token ({response.status_code}):\n{response.text}")
